import type { ReactNode } from 'react';
import styles from '../styles/folder-tabs.module.css';

/* Folder tabs local do módulo de Metas · aba ativa branca conectada ao painel.
   O DS não cobre este padrão ainda (pill tabs do ModuleHeader é diferente).
   Quando virar componente do `@smartleader/ui`, este arquivo some e o import
   em GoalsShell volta pro pacote. */

export interface FolderTabItem {
  id: string;
  label: string;
}

export interface FolderTabsProps {
  tabs: readonly FolderTabItem[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel?: string;
  children: ReactNode;
}

export function FolderTabs({ tabs, value, onChange, ariaLabel, children }: FolderTabsProps) {
  return (
    <div className={styles.wrapper}>
      <div role="tablist" aria-label={ariaLabel} className={styles.tabList}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === value}
            className={tab.id === value ? `${styles.tab} ${styles.tabActive}` : styles.tab}
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className={styles.panel}>
        {children}
      </div>
    </div>
  );
}
