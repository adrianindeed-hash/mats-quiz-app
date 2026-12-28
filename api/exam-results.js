import { put, list, get, del } from '@vercel/blob';
import { metric } from '@vercel/functions';
import {
  BLOB_PREFIX,
  MAX_PAYLOAD_BYTES,
  attachAttemptNumbers,
  buildStoredRecord,
  computeAggregateStats,
  isAllowedSubmissionOrigin,
  isValidBlobPathname,
  summarizeRecord,
  validateBatchPathnames,
  validateExamSubmission,
  verifyAdminAuth,
} from '../lib/examServer.js';
import {
  getCachedList,
  getCachedSummary,
  invalidateAfterDelete,
  invalidateAfterWrite,
  setCachedList,
  setCachedSummary,
} from '../lib/examCache.js';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function checkAdminAuth(request) {
  const expectedKey = process.env.EXAM_ADMIN_KEY;
  if (!expectedKey || !expectedKey.trim()) {
    return jsonResponse({ error: 'Admin passcode is not configured on the server.' }, 503);
  }
  const ok = verifyAdminAuth(request.headers.get('authorization'), expectedKey);
  if (!ok) {
    return jsonResponse({ error: 'Unauthorized: invalid admin passcode.' }, 401);
  }
  return null;
}

async function readWithConcurrency(items, concurrency, fn) {
  const results = new Array(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const idx = cursor;
      cursor += 1;
      results[idx] = await fn(items[idx], idx);
    }
  }

  const workers = [];
  const count = Math.min(concurrency, items.length);
  for (let i = 0; i < count; i++) {
    workers.push(worker());
  }
  await Promise.all(workers);
  return results;
}

export async function POST(request) {
  const startedAt = performance.now();
  let unitTag = 'unknown';

  try {
    const originCheck = isAllowedSubmissionOrigin(request);
    if (!originCheck.ok) {
      metric('exam_results.submitted', 1, { outcome: 'forbidden_origin', unit: unitTag });
      return jsonResponse({ error: originCheck.error }, 403);
    }

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      metric('exam_results.submitted', 1, { outcome: 'unconfigured', unit: unitTag });
      return jsonResponse({ error: 'Cloud storage is not configured on this deployment.' }, 503);
    }

    const rawText = await request.text();
    if (Buffer.byteLength(rawText, 'utf8') > MAX_PAYLOAD_BYTES) {
      metric('exam_results.submitted', 1, { outcome: 'payload_too_large', unit: unitTag });
      return jsonResponse({ error: 'Submission payload exceeds 64 KB limit.' }, 413);
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      metric('exam_results.submitted', 1, { outcome: 'invalid_json', unit: unitTag });
      return jsonResponse({ error: 'Invalid JSON payload.' }, 400);
    }

    const validation = validateExamSubmission(parsed);
    if (!validation.ok) {
      metric('exam_results.submitted', 1, { outcome: 'validation_error', unit: unitTag });
      return jsonResponse({ error: validation.error }, 400);
    }

    unitTag = validation.data.unit;
    const { pathname, record } = buildStoredRecord(validation.data);

    // allowOverwrite keeps silent client retries idempotent on the same clientSubmissionId
    await put(pathname, JSON.stringify(record), {
      access: 'private',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: true,
    });

    await invalidateAfterWrite({ pathname, summary: summarizeRecord(record, pathname) });

    metric('exam_results.submitted', 1, { outcome: 'success', unit: unitTag });
    return jsonResponse(
      {
        ok: true,
        id: record.id,
        submittedAt: record.submittedAt,
        pathname,
      },
      201
    );
  } catch (err) {
    console.error('POST /api/exam-results failed:', err);
    metric('exam_results.submitted', 1, { outcome: 'error', unit: unitTag });
    return jsonResponse({ error: 'Failed to save exam result.' }, 500);
  } finally {
    metric('exam_results.submit_duration_ms', Math.round(performance.now() - startedAt));
  }
}

export async function GET(request) {
  const startedAt = performance.now();

  try {
    const authError = checkAdminAuth(request);
    if (authError) {
      metric('exam_results.admin_list', 1, { outcome: 'unauthorized' });
      return authError;
    }

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      metric('exam_results.admin_list', 1, { outcome: 'unconfigured' });
      return jsonResponse({ error: 'Cloud storage is not configured on this deployment.' }, 503);
    }

    const url = new URL(request.url);
    const singlePathname = url.searchParams.get('pathname');

    if (singlePathname) {
      if (!isValidBlobPathname(singlePathname)) {
        return jsonResponse({ error: 'Invalid record pathname.' }, 400);
      }

      const blobRes = await get(singlePathname, { access: 'private' });
      if (!blobRes || blobRes.statusCode !== 200) {
        return jsonResponse({ error: 'Record not found.' }, 404);
      }

      const record = await new Response(blobRes.stream).json();
      metric('exam_results.admin_list', 1, { outcome: 'detail_success' });
      return jsonResponse({ record: { ...record, pathname: singlePathname } }, 200);
    }

    const rawLimit = Number(url.searchParams.get('limit')) || 200;
    const limit = Math.max(1, Math.min(500, Math.round(rawLimit)));

    const cachedList = await getCachedList(limit);
    if (cachedList) {
      metric('exam_results.admin_list', 1, { outcome: 'success', cache: 'list_hit' });
      return jsonResponse(cachedList, 200);
    }

    const listing = await list({ prefix: BLOB_PREFIX, limit });
    const sortedBlobs = [...(listing.blobs || [])].sort(
      (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );

    const rawRecords = (
      await readWithConcurrency(sortedBlobs, 15, async (blob) => {
        if (!isValidBlobPathname(blob.pathname)) return null;
        try {
          const cachedSummary = await getCachedSummary(blob.pathname);
          if (cachedSummary) return cachedSummary;

          const res = await get(blob.pathname, { access: 'private' });
          if (!res || res.statusCode !== 200) return null;
          const data = await new Response(res.stream).json();
          const summary = summarizeRecord(data, blob.pathname);
          await setCachedSummary(blob.pathname, summary);
          return summary;
        } catch (readErr) {
          console.error('Failed reading exam blob:', blob.pathname, readErr);
          return null;
        }
      })
    ).filter(Boolean);

    const records = attachAttemptNumbers(rawRecords);
    const summary = computeAggregateStats(records);
    const payload = {
      records,
      summary,
      totalListed: sortedBlobs.length,
      hasMore: Boolean(listing.hasMore),
    };

    await setCachedList(limit, payload);

    metric('exam_results.admin_list', 1, { outcome: 'success', cache: 'miss' });
    return jsonResponse(payload, 200);
  } catch (err) {
    console.error('GET /api/exam-results failed:', err);
    metric('exam_results.admin_list', 1, { outcome: 'error' });
    return jsonResponse({ error: 'Failed to load exam results.' }, 500);
  } finally {
    metric('exam_results.admin_list_duration_ms', Math.round(performance.now() - startedAt));
  }
}

export async function DELETE(request) {
  try {
    const authError = checkAdminAuth(request);
    if (authError) {
      metric('exam_results.deleted', 1, { outcome: 'unauthorized' });
      return authError;
    }

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return jsonResponse({ error: 'Cloud storage is not configured on this deployment.' }, 503);
    }

    const url = new URL(request.url);
    const pathname = url.searchParams.get('pathname');

    if (pathname) {
      if (!isValidBlobPathname(pathname)) {
        return jsonResponse({ error: 'Invalid record pathname.' }, 400);
      }

      const found = await list({ prefix: pathname, limit: 5 });
      const matched = (found.blobs || []).find((b) => b.pathname === pathname);
      if (!matched) {
        return jsonResponse({ error: 'Record not found.' }, 404);
      }

      await del(matched.url);
      await invalidateAfterDelete([pathname]);
      metric('exam_results.deleted', 1, { outcome: 'success' });
      return jsonResponse({ ok: true, deleted: pathname, deletedCount: 1 }, 200);
    }

    // Batch delete via JSON body { pathnames: [...] }
    let parsedBody;
    try {
      parsedBody = await request.json();
    } catch {
      return jsonResponse({ error: 'Provide ?pathname= or JSON body { pathnames: [...] }.' }, 400);
    }

    const validation = validateBatchPathnames(parsedBody);
    if (!validation.ok) {
      return jsonResponse({ error: validation.error }, 400);
    }

    const targetSet = new Set(validation.pathnames);
    const matchedUrls = [];
    const matchedPathnames = [];
    let cursor;

    do {
      const page = await list({ prefix: BLOB_PREFIX, limit: 1000, cursor });
      for (const blob of page.blobs || []) {
        if (targetSet.has(blob.pathname)) {
          matchedUrls.push(blob.url);
          matchedPathnames.push(blob.pathname);
          targetSet.delete(blob.pathname);
        }
      }
      cursor = page.hasMore && targetSet.size > 0 ? page.cursor : undefined;
    } while (cursor);

    if (matchedUrls.length === 0) {
      return jsonResponse({ error: 'No matching records found to delete.' }, 404);
    }

    await del(matchedUrls);
    await invalidateAfterDelete(matchedPathnames);
    metric('exam_results.deleted', matchedUrls.length, { outcome: 'batch_success' });
    return jsonResponse(
      { ok: true, deletedCount: matchedUrls.length, deleted: matchedPathnames },
      200
    );
  } catch (err) {
    console.error('DELETE /api/exam-results failed:', err);
    metric('exam_results.deleted', 1, { outcome: 'error' });
    return jsonResponse({ error: 'Failed to delete exam record(s).' }, 500);
  }
}
