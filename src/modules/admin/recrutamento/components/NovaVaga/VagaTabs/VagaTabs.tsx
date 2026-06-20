import { useRef } from 'react';
import { useIsStuck } from '../../../hooks/useIsStuck';
import styles from './VagaTabs.module.css';

export interface VagaTab {
  id: string;
  label: string;
}

export interface VagaTabsProps {
  tabs: VagaTab[];
  selectedId: string;
  onSelect: (id: string) => void;
}

/* Tabs de navegação livre da EDIÇÃO de vaga (Figma 139-18728) · substituem o
   WizardStepper linear da criação. Estilo segmentado (track cinza + pílula
   branca ativa) · sticky no topo com a mesma receita do WizardStepper (colapsa
   full-bleed com divider ao grudar). Navegação por teclado (setas/Home/End ·
   roving tabIndex). */
export function VagaTabs({ tabs, selectedId, onSelect }: VagaTabsProps) {
  const stickyRef = useRef<HTMLDivElement>(null);
  const collapsed = useIsStuck(stickyRef);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const idx = tabs.findIndex((t) => t.id === selectedId);
    if (idx === -1) return;
    let next: number;
    if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    else return;
    e.preventDefault();
    const nextId = tabs[next].id;
    onSelect(nextId);
    tabRefs.current[nextId]?.focus();
  }

  return (
    <div ref={stickyRef} className={styles.sticky} data-collapsed={collapsed}>
      <div
        className={styles.track}
        role="tablist"
        aria-label="Etapas da vaga"
        onKeyDown={handleKeyDown}
      >
        {tabs.map((tab) => {
          const active = tab.id === selectedId;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              type="button"
              role="tab"
              id={`vaga-tab-${tab.id}`}
              aria-selected={active}
              aria-controls="vaga-tabpanel"
              tabIndex={active ? 0 : -1}
              className={styles.tab}
              data-active={active || undefined}
              onClick={() => onSelect(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
