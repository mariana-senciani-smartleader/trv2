import { useMemo } from 'react';
import { ChevronRight, FileText } from 'lucide-react';
import { groupByTitle, type StorybookEntry } from './storybook';
import styles from './ComponentExplorer.module.css';

interface StoryListProps {
  entries: StorybookEntry[];
  query: string;
  selectedId: string | null;
  onSelect: (entry: StorybookEntry) => void;
}

export default function StoryList({ entries, query, selectedId, onSelect }: StoryListProps) {
  const groups = useMemo(() => groupByTitle(entries, query), [entries, query]);

  if (groups.length === 0) {
    return (
      <div className={styles.empty}>
        Nada encontrado para <strong>"{query}"</strong>.
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {groups.map((group) => (
        <div key={group.title} className={styles.group}>
          <div className={styles.groupTitle}>{group.title}</div>
          {group.stories.map((story) => {
            const isActive = story.id === selectedId;
            return (
              <button
                key={story.id}
                className={`${styles.storyItem} ${isActive ? styles.storyItemActive : ''}`}
                onClick={() => onSelect(story)}
                type="button"
              >
                <span className={styles.storyItemIcon}>
                  {story.type === 'docs' ? <FileText size={12} /> : <ChevronRight size={12} />}
                </span>
                <span className={styles.storyItemName}>{story.name}</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
