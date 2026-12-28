import { getCache } from '@vercel/functions';

// Explicit project-scoped namespace is mandatory on Hobby teams where Runtime Cache is shared
export const CACHE_NAMESPACE = 'mats-quiz-app:v1';
export const LIST_CACHE_TAG = 'exam-results:list';
export const SUMMARY_CACHE_TAG = 'exam-results:summaries';
export const SUMMARY_TTL_SECONDS = 86400; // 24h; immutable per submission
export const LIST_TTL_SECONDS = 300; // 5m safety TTL
export const MAX_LIST_CACHE_BYTES = 1_500_000; // Keep well under 2 MB Runtime Cache item limit

export function summaryCacheKey(pathname) {
  return `summary:${pathname}`;
}

export function listCacheKey(limit) {
  return `list:${limit}`;
}

function resolveRuntimeCache(customCache) {
  if (customCache !== undefined) {
    return customCache;
  }
  try {
    return getCache({ namespace: CACHE_NAMESPACE });
  } catch {
    return null;
  }
}

export async function getCachedList(limit, cacheOverride) {
  const cache = resolveRuntimeCache(cacheOverride);
  if (!cache) return null;
  try {
    const value = await cache.get(listCacheKey(limit));
    return value && Array.isArray(value.records) ? value : null;
  } catch {
    return null;
  }
}

export async function setCachedList(limit, payload, cacheOverride) {
  const cache = resolveRuntimeCache(cacheOverride);
  if (!cache) return false;
  try {
    const size = Buffer.byteLength(JSON.stringify(payload), 'utf8');
    if (size >= MAX_LIST_CACHE_BYTES) return false;
    await cache.set(listCacheKey(limit), payload, {
      ttl: LIST_TTL_SECONDS,
      tags: [LIST_CACHE_TAG],
      name: 'exam-list',
    });
    return true;
  } catch {
    return false;
  }
}

export async function getCachedSummary(pathname, cacheOverride) {
  const cache = resolveRuntimeCache(cacheOverride);
  if (!cache) return null;
  try {
    const value = await cache.get(summaryCacheKey(pathname));
    return value && typeof value === 'object' ? value : null;
  } catch {
    return null;
  }
}

export async function setCachedSummary(pathname, summary, cacheOverride) {
  const cache = resolveRuntimeCache(cacheOverride);
  if (!cache || !summary) return false;
  try {
    await cache.set(summaryCacheKey(pathname), summary, {
      ttl: SUMMARY_TTL_SECONDS,
      tags: [SUMMARY_CACHE_TAG],
      name: 'exam-summary',
    });
    return true;
  } catch {
    return false;
  }
}

export async function invalidateAfterWrite({ pathname, summary }, cacheOverride) {
  const cache = resolveRuntimeCache(cacheOverride);
  if (!cache) return;
  try {
    if (pathname && summary) {
      await setCachedSummary(pathname, summary, cache);
    }
    await cache.expireTag(LIST_CACHE_TAG);
  } catch {
    // Blob remains source of truth if cache invalidation fails
  }
}

export async function invalidateAfterDelete(pathnames, cacheOverride) {
  const cache = resolveRuntimeCache(cacheOverride);
  if (!cache) return;
  try {
    const list = Array.isArray(pathnames) ? pathnames : [];
    await Promise.all(list.map((p) => cache.delete(summaryCacheKey(p))));
    await cache.expireTag(LIST_CACHE_TAG);
  } catch {
    // Blob remains source of truth if cache invalidation fails
  }
}
