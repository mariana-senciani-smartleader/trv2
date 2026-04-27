import { useEffect, useState } from 'react';
import { getStorybookUrl, type StorybookEntry, type StorybookIndex } from './storybook';

interface State {
  loading: boolean;
  error: string | null;
  entries: StorybookEntry[];
  url: string;
}

interface FetchResult {
  fetchedFor: string | null;
  entries: StorybookEntry[];
  error: string | null;
}

const CACHE_TTL_MS = 30_000;
let cache: { fetchedAt: number; data: StorybookEntry[]; url: string } | null = null;

async function fetchIndex(url: string, signal: AbortSignal): Promise<StorybookEntry[]> {
  const res = await fetch(`${url.replace(/\/$/, '')}/index.json`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = (await res.json()) as StorybookIndex;
  return Object.values(json.entries);
}

/**
 * Fetches the Storybook stories index with a 30s in-memory cache.
 * `loading` is derived in render — never set synchronously inside the effect
 * (per .nutshell/conventions/react-hooks.md).
 */
export function useStorybookIndex(enabled: boolean): State {
  const url = getStorybookUrl();
  const [result, setResult] = useState<FetchResult>(() => {
    if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS && cache.url === url) {
      return { fetchedFor: cache.url, entries: cache.data, error: null };
    }
    return { fetchedFor: null, entries: [], error: null };
  });

  useEffect(() => {
    if (!enabled) return;
    // Cache hits are handled in the lazy state initializer · nothing to do here.
    if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS && cache.url === url) {
      return;
    }
    const ctrl = new AbortController();
    fetchIndex(url, ctrl.signal)
      .then((entries) => {
        cache = { fetchedAt: Date.now(), data: entries, url };
        setResult({ fetchedFor: url, entries, error: null });
      })
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return;
        const msg = err instanceof Error ? err.message : 'unknown error';
        setResult({ fetchedFor: url, entries: [], error: msg });
      });
    return () => ctrl.abort();
  }, [enabled, url]);

  const loading = enabled && result.fetchedFor !== url;

  return { loading, error: result.error, entries: result.entries, url };
}
