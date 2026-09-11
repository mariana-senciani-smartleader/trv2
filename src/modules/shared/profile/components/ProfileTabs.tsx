import styles from './ProfileTabs.module.css';

export interface ProfileTab {
  label: string;
}

export interface ProfileTabsProps {
  tabs: readonly ProfileTab[];
  value: string;
  onChange: (label: string) => void;
  ariaLabel?: string;
  /**
   * Rótulo da aba que recebe o ponto de pendência · fica visível enquanto
   * houver algo a preencher, inclusive com a aba já aberta. Some só aos 100%
   * (quem decide é o consumidor, passando `undefined`).
   */
  pendingDotOn?: string;
}

/**
 * Abas underline do perfil · barra full width com traço da cor de marca na aba
 * ativa.
 *
 * Local, não do pacote: o `UnderlineTabs` do `@smartleader/ui` roda na paleta
 * navy da Universidade Corporativa (`hsl(var(--uc-*))`) e o `Tabs` é pill.
 * Falta no DS uma variante underline em light mode · proposta registrada em
 * `.sml-ui-pending/underline-tabs-light-variant.md`.
 */
export function ProfileTabs({ tabs, value, onChange, ariaLabel, pendingDotOn }: ProfileTabsProps) {
  return (
    <div className={styles.bar} role="tablist" aria-label={ariaLabel}>
      <div className={styles.inner}>
        {tabs.map((tab) => {
          const active = tab.label === value;
          const showDot = pendingDotOn === tab.label;
          return (
            <button
              key={tab.label}
              type="button"
              role="tab"
              aria-selected={active}
              className={`${styles.tab} ${active ? styles.tabActive : ''}`}
              onClick={() => onChange(tab.label)}
            >
              {tab.label}
              {showDot && <span className={styles.dot} aria-label="Há pendências" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default ProfileTabs;
