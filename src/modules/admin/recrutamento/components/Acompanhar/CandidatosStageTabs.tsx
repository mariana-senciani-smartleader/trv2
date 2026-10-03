import { useRef } from 'react';
import styles from './CandidatosStageTabs.module.css';

export interface StageTab {
  id: string;
  label: string;
  count: number;
}

export interface CandidatosStageTabsProps {
  tabs: StageTab[];
  selectedId: string;
  onSelect: (id: string) => void;
}

/* Tabs de etapas da tela "Acompanhar vaga" (Figma 148-21315) · pílulas em track
   cinza + pílula branca ativa, cada uma com badge de contagem. Navegação livre
   por clique + teclado (setas/Home/End · roving tabIndex). Sem sticky (difere do
   VagaTabs · por isso é componente próprio). */
export function CandidatosStageTabs({ tabs, selectedId, onSelect }: CandidatosStageTabsProps) {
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
    <div
      className={styles.tabs}
      role="tablist"
      aria-label="Etapas do processo seletivo"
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
            id={`stage-tab-${tab.id}`}
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            className={styles.tab}
            data-active={active || undefined}
            onClick={() => onSelect(tab.id)}
          >
            <span>{tab.label}</span>
            <span className={styles.count}>{tab.count}</span>
          </button>
        );
      })}
    </div>
  );
}
