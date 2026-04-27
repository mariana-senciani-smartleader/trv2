import { useMemo, useState } from 'react';
import { Search, X, AlertTriangle, Loader2 } from 'lucide-react';
import StoryList from './StoryList';
import StoryPreview from './StoryPreview';
import { useStorybookIndex } from './useStorybookIndex';
import type { StorybookEntry } from './storybook';
import styles from './ComponentExplorer.module.css';

interface ComponentExplorerProps {
  open: boolean;
  onClose: () => void;
}

export default function ComponentExplorer({ open, onClose }: ComponentExplorerProps) {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { loading, error, entries, url } = useStorybookIndex(open);

  const storyEntries = useMemo(() => entries.filter((e) => e.type === 'story'), [entries]);

  // Derived: explicit selection wins, otherwise fall back to first story (no setState in effect).
  const effectiveSelectedId = selectedId ?? storyEntries[0]?.id ?? null;

  if (!open) return null;

  function handleSelect(entry: StorybookEntry) {
    setSelectedId(entry.id);
  }

  return (
    <>
      <div className={styles.backdrop} onClick={onClose} />
      <aside className={styles.drawer} role="dialog" aria-label="Component Explorer">
        <header className={styles.header}>
          <div>
            <div className={styles.headerTitle}>Component Explorer</div>
            <div className={styles.headerSubtitle}>{url}</div>
          </div>
          <button
            className={styles.closeButton}
            onClick={onClose}
            type="button"
            aria-label="Fechar"
          >
            <X size={16} />
          </button>
        </header>

        <div className={styles.searchBar}>
          <Search size={14} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            type="search"
            placeholder="Buscar componente, story..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>

        <div className={styles.body}>
          <div className={styles.listColumn}>
            {loading && (
              <div className={styles.statusBox}>
                <Loader2 size={14} className={styles.spinner} />
                Carregando stories...
              </div>
            )}
            {error && (
              <div className={styles.statusBox}>
                <AlertTriangle size={14} className={styles.statusIconError} />
                <div>
                  <div>Storybook offline ou inacessível.</div>
                  <div className={styles.statusHint}>
                    Suba <code>pnpm storybook</code> no <code>sml-ui</code> ou ajuste{' '}
                    <code>VITE_STORYBOOK_URL</code> em <code>.env.local</code>.
                  </div>
                  <div className={styles.statusHint}>{error}</div>
                </div>
              </div>
            )}
            {!loading && !error && (
              <StoryList
                entries={storyEntries}
                query={query}
                selectedId={effectiveSelectedId}
                onSelect={handleSelect}
              />
            )}
          </div>

          <div className={styles.previewColumn}>
            <StoryPreview storyId={error ? null : effectiveSelectedId} />
          </div>
        </div>
      </aside>
    </>
  );
}
