import { put, list, get, del } from '@vercel/blob';
import { metric } from '@vercel/functions';
import {
  BLOB_PREFIX,
  MAX_PAYLOAD_BYTES,
  buildStoredRecord,
  computeAggregateStats,
  isValidBlobPathname,
  summarizeRecord,
  validateExamSubmission,
  verifyAdminAuth,
} from '../lib/examServer.js';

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

    await put(pathname, JSON.stringify(record), {
      access: 'private',
      contentType: 'application/json',
      addRandomSuffix: false,
    });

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

    const listing = await list({ prefix: BLOB_PREFIX, limit });
    const sortedBlobs = [...(listing.blobs || [])].sort(
      (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );

    const records = (
      await readWithConcurrency(sortedBlobs, 15, async (blob) => {
        if (!isValidBlobPathname(blob.pathname)) return null;
        try {
          const res = await get(blob.pathname, { access: 'private' });
          if (!res || res.statusCode !== 200) return null;
          const data = await new Response(res.stream).json();
          return summarizeRecord(data, blob.pathname);
        } catch (readErr) {
          console.error('Failed reading exam blob:', blob.pathname, readErr);
          return null;
        }
      })
    ).filter(Boolean);

    records.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
    const summary = computeAggregateStats(records);

    metric('exam_results.admin_list', 1, { outcome: 'success' });
    return jsonResponse(
      {
        records,
        summary,
        totalListed: sortedBlobs.length,
        hasMore: Boolean(listing.hasMore),
      },
      200
    );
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
    if (!pathname || !isValidBlobPathname(pathname)) {
      return jsonResponse({ error: 'Invalid record pathname.' }, 400);
    }

    const found = await list({ prefix: pathname, limit: 5 });
    const matched = (found.blobs || []).find((b) => b.pathname === pathname);
    if (!matched) {
      return jsonResponse({ error: 'Record not found.' }, 404);
    }

    await del(matched.url);
    metric('exam_results.deleted', 1, { outcome: 'success' });
    return jsonResponse({ ok: true, deleted: pathname }, 200);
  } catch (err) {
    console.error('DELETE /api/exam-results failed:', err);
    metric('exam_results.deleted', 1, { outcome: 'error' });
    return jsonResponse({ error: 'Failed to delete exam record.' }, 500);
  }
}
