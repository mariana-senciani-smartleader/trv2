import styles from './PanelTabs.module.css';

export interface PanelTab {
  id: string;
  label: string;
}

interface PanelTabsProps {
  tabs: PanelTab[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel: string;
}

/**
 * Abas em formato de pasta · a aba ativa é branca e encosta no card de baixo,
 * como no ciclo avaliativo do produto.
 *
 * Não existe equivalente no DS: `Tabs` e `SegmentedControl` são pill, o
 * `UnderlineTabs` é da paleta navy da Universidade Corporativa e o
 * `legacy/horizontal-tabs` não tem a variante de pasta. Fica local ao módulo até
 * aparecer um segundo uso.
 */
export default function PanelTabs({ tabs, value, onChange, ariaLabel }: PanelTabsProps) {
  return (
    <div className={styles.root} role="tablist" aria-label={ariaLabel}>
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            className={`${styles.tab} ${active ? styles.tabActive : ''}`}
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
