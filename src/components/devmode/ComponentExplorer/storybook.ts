/**
 * Types and helpers for the Storybook 7+ stories index (`/index.json`).
 * The Component Explorer uses this to populate its list and preview iframe.
 */

export interface StorybookEntry {
  id: string;
  title: string;
  name: string;
  importPath: string;
  type: 'story' | 'docs';
  tags?: string[];
}

export interface StorybookIndex {
  v: number;
  entries: Record<string, StorybookEntry>;
}

export interface StoryGroup {
  title: string;
  stories: StorybookEntry[];
}

const FALLBACK_URL = 'http://localhost:6006';

export function getStorybookUrl(): string {
  return import.meta.env.VITE_STORYBOOK_URL ?? FALLBACK_URL;
}

export function buildPreviewUrl(storyId: string): string {
  const base = getStorybookUrl().replace(/\/$/, '');
  return `${base}/iframe.html?id=${encodeURIComponent(storyId)}&viewMode=story`;
}

export function buildExternalUrl(storyId: string): string {
  const base = getStorybookUrl().replace(/\/$/, '');
  return `${base}/?path=/story/${encodeURIComponent(storyId)}`;
}

export function groupByTitle(
  entries: StorybookEntry[],
  query: string,
): StoryGroup[] {
  const filter = query.trim().toLowerCase();
  const filtered = filter
    ? entries.filter(
        (e) =>
          e.title.toLowerCase().includes(filter) ||
          e.name.toLowerCase().includes(filter),
      )
    : entries;

  const byTitle = new Map<string, StorybookEntry[]>();
  for (const entry of filtered) {
    const list = byTitle.get(entry.title) ?? [];
    list.push(entry);
    byTitle.set(entry.title, list);
  }

  return Array.from(byTitle.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([title, stories]) => ({
      title,
      stories: stories.sort((a, b) => {
        if (a.type !== b.type) return a.type === 'docs' ? -1 : 1;
        return a.name.localeCompare(b.name);
      }),
    }));
}
