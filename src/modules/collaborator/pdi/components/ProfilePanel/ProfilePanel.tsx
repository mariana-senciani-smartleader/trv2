import { useCallback, useRef, useState } from 'react';
import { Avatar, Icon, Select } from '@smartleader/ui';
import type { Person } from '../../data/types';
import { useFlow } from '../../hooks/useFlow';
import { SelfAssessmentDrawer } from '../panels/SelfAssessmentDrawer';
import { ConsolidatedReportModal } from '../modals/ConsolidatedReportModal';
import styles from './ProfilePanel.module.css';

const MIN_WIDTH = 280;
const MAX_WIDTH = 640;
const DEFAULT_WIDTH = 380;
const COLLAPSED_WIDTH = 76;
const STORAGE_KEY = 'pdi-panel-width';

function readStoredWidth(): number {
  try {
    const saved = Number(localStorage.getItem(STORAGE_KEY));
    if (saved >= MIN_WIDTH && saved <= MAX_WIDTH) return saved;
  } catch {
    /* ignore */
  }
  return DEFAULT_WIDTH;
}

export type ProfileTab = 'resultados' | 'etapas';

/** Estágio de cada etapa da timeline (aba "Etapas"). */
export type StepState = 'done' | 'active' | 'pending';

export interface ProfilePanelStep {
  label: string;
  state: StepState;
}

export interface ProfilePanelProps {
  person: Person;
  steps: ProfilePanelStep[];
  onClose: () => void;
}

interface AccordionStat {
  label: string;
  value: string;
}

interface AccordionSection {
  id: string;
  title: string;
  dotColor: string;
  stats: AccordionStat[];
  emptyLabel: string;
}

const SECTIONS: AccordionSection[] = [
  {
    id: 'feedbacks',
    title: 'Feedbacks (00)',
    dotColor: 'var(--sl-brand-600)',
    stats: [
      { label: 'Melhoria', value: '00' },
      { label: 'Favoráveis', value: '00' },
      { label: 'Especiais', value: '00' },
      { label: 'Solicitados', value: '00' },
    ],
    emptyLabel: 'Nenhum feedback encontrado',
  },
  {
    id: 'formal',
    title: 'Avaliação Formal',
    dotColor: 'var(--sl-success-500)',
    stats: [
      { label: 'Avaliações Recebidas', value: '01' },
      { label: 'Resultado das Avaliações', value: '0,00%' },
    ],
    emptyLabel: 'Nenhuma avaliação formal anterior',
  },
  {
    id: 'expressa',
    title: 'Avaliação Expressa',
    dotColor: 'var(--sl-warning-500)',
    stats: [
      { label: 'Avaliações Recebidas', value: '00' },
      { label: 'Resultado das Avaliações', value: '0,00%' },
    ],
    emptyLabel: 'Ops! Nenhuma avaliação expressa encontrada.',
  },
];

export function ProfilePanel({ person, steps, onClose }: ProfilePanelProps) {
  const { relation, anonymized, toggleAnonymized, leftCollapsed, setLeftCollapsed } = useFlow();
  const isLeader = relation === 'leader';

  const [tab, setTab] = useState<ProfileTab>('resultados');
  const [openSection, setOpenSection] = useState<string | null>(null);
  const [year, setYear] = useState('2026');
  const [width, setWidth] = useState(readStoredWidth);
  const [selfOpen, setSelfOpen] = useState(false);
  const [consolidatedOpen, setConsolidatedOpen] = useState(false);
  const widthRef = useRef(width);

  const persistWidth = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(widthRef.current));
    } catch {
      /* ignore */
    }
  }, []);

  const handleDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      const startX = e.clientX;
      const startWidth = widthRef.current;

      const onMove = (ev: PointerEvent) => {
        const next = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, startWidth + (ev.clientX - startX)));
        widthRef.current = next;
        setWidth(next);
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        document.body.style.removeProperty('user-select');
        document.body.style.removeProperty('cursor');
        persistWidth();
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'col-resize';
    },
    [persistWidth],
  );

  const handleKeyResize = useCallback(
    (e: React.KeyboardEvent) => {
      const step = e.shiftKey ? 40 : 16;
      let delta: number;
      if (e.key === 'ArrowLeft') delta = -step;
      else if (e.key === 'ArrowRight') delta = step;
      else return;
      e.preventDefault();
      const next = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, widthRef.current + delta));
      widthRef.current = next;
      setWidth(next);
      persistWidth();
    },
    [persistWidth],
  );

  const badgeLabel = isLeader ? 'Equipe' : 'Autoavaliação';
  const displayName = anonymized ? 'Avaliado(a)' : person.name;
  const displayRole = anonymized ? '••••••••' : person.role;

  const leaderPanels = isLeader && (
    <>
      <SelfAssessmentDrawer open={selfOpen} onClose={() => setSelfOpen(false)} />
      <ConsolidatedReportModal open={consolidatedOpen} onClose={() => setConsolidatedOpen(false)} />
    </>
  );

  if (leftCollapsed) {
    return (
      <aside
        className={`${styles.panel} ${styles.panelCollapsed}`}
        style={{ flex: `0 0 ${COLLAPSED_WIDTH}px`, width: COLLAPSED_WIDTH }}
      >
        <div className={styles.railTop}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => setLeftCollapsed(false)}
            aria-label="Expandir painel"
          >
            <Icon name="chevron-right" size={20} />
          </button>
        </div>
        <div className={styles.railBody}>
          {anonymized ? (
            <span className={styles.blob} data-size="md" aria-hidden="true" />
          ) : (
            <Avatar size="md" src={person.avatarUrl} alt={person.name} />
          )}
          <button
            type="button"
            className={`${styles.railTab} ${tab === 'resultados' ? styles.railTabActive : ''}`}
            onClick={() => {
              setTab('resultados');
              setLeftCollapsed(false);
            }}
            aria-label="Resultados"
          >
            <Icon name="user-01" size={18} />
          </button>
          <button
            type="button"
            className={`${styles.railTab} ${tab === 'etapas' ? styles.railTabActive : ''}`}
            onClick={() => {
              setTab('etapas');
              setLeftCollapsed(false);
            }}
            aria-label="Etapas"
          >
            <Icon name="zap" size={18} />
          </button>
        </div>
        {leaderPanels}
      </aside>
    );
  }

  return (
    <aside className={styles.panel} style={{ flex: `0 0 ${width}px`, width }}>
      <div className={styles.topBar}>
        <button type="button" className={styles.iconBtn} onClick={onClose} aria-label="Fechar">
          <Icon name="x" size={20} />
        </button>
        <div className={styles.topBarActions}>
          {isLeader && (
            <button
              type="button"
              className={styles.iconBtn}
              onClick={toggleAnonymized}
              aria-label={anonymized ? 'Mostrar identidade' : 'Ocultar identidade'}
              aria-pressed={anonymized}
            >
              <Icon name={anonymized ? 'eye-off' : 'eye'} size={20} />
            </button>
          )}
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => setLeftCollapsed(true)}
            aria-label="Minimizar painel"
          >
            <Icon name="chevron-left" size={20} />
          </button>
        </div>
      </div>

      <div className={styles.identity}>
        <div className={styles.avatarWrap}>
          {anonymized ? (
            <span className={styles.blob} aria-hidden="true" />
          ) : (
            <Avatar size="2xl" src={person.avatarUrl} alt={person.name} />
          )}
          <span className={styles.selfBadge} data-variant={isLeader ? 'team' : 'self'}>
            {badgeLabel}
          </span>
        </div>
        <h2 className={styles.name}>{displayName}</h2>
        <p className={styles.role}>{displayRole}</p>

        {isLeader && (
          <div className={styles.leaderActions}>
            <button type="button" className={styles.leaderBtn} onClick={() => setSelfOpen(true)}>
              <Icon name="user-check-01" size={16} /> Ver Autoavaliação
            </button>
            <button type="button" className={styles.leaderBtn} onClick={() => setConsolidatedOpen(true)}>
              <Icon name="file-05" size={16} /> Ver relatório consolidado
            </button>
          </div>
        )}
      </div>

      <div className={styles.tabs} role="tablist" aria-label="Contexto do avaliado">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'resultados'}
          className={`${styles.tab} ${tab === 'resultados' ? styles.tabActive : ''}`}
          onClick={() => setTab('resultados')}
        >
          <Icon name="user-01" size={16} />
          Resultados
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'etapas'}
          className={`${styles.tab} ${tab === 'etapas' ? styles.tabActive : ''}`}
          onClick={() => setTab('etapas')}
        >
          <Icon name="zap" size={16} />
          Etapas
        </button>
      </div>

      <div className={styles.scrollArea}>
        {tab === 'resultados' ? (
          <>
            <div className={styles.yearFilter}>
              <p className={styles.yearHint}>Você pode selecionar o filtro de ano para ver o resultado</p>
              <Select
                id="pdi-year-filter"
                options={[
                  { value: '2026', label: '2026' },
                  { value: '2025', label: '2025' },
                ]}
                value={year}
                onChange={setYear}
              />
            </div>

            <div className={styles.accordions}>
              {SECTIONS.map((section) => {
                const open = openSection === section.id;
                return (
                  <div key={section.id} className={styles.accordion}>
                    <button
                      type="button"
                      className={styles.accordionHeader}
                      aria-expanded={open}
                      onClick={() => setOpenSection((prev) => (prev === section.id ? null : section.id))}
                    >
                      <span className={styles.accordionTitle}>
                        <span className={styles.dot} style={{ background: section.dotColor }} />
                        {section.title}
                      </span>
                      <Icon name={open ? 'chevron-up' : 'chevron-down'} size={16} />
                    </button>

                    <div className={styles.statRow}>
                      {section.stats.map((stat) => (
                        <div key={stat.label} className={styles.stat}>
                          <span className={styles.statValue}>{stat.value}</span>
                          <span className={styles.statLabel}>{stat.label}</span>
                        </div>
                      ))}
                    </div>

                    {open && (
                      <div className={styles.accordionBody}>
                        <div className={styles.emptyInline}>
                          <Icon name="inbox-01" size={20} />
                          <span>{section.emptyLabel}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <ol className={styles.timeline}>
            {steps.map((step, idx) => (
              <li key={step.label} className={styles.timelineItem} data-state={step.state}>
                <span className={styles.timelineMarker}>
                  {step.state === 'done' ? <Icon name="check" size={12} /> : idx + 1}
                </span>
                <span className={styles.timelineLabel}>{step.label}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div
        className={styles.resizeHandle}
        role="separator"
        aria-orientation="vertical"
        aria-label="Redimensionar painel"
        aria-valuenow={width}
        aria-valuemin={MIN_WIDTH}
        aria-valuemax={MAX_WIDTH}
        tabIndex={0}
        onPointerDown={handleDown}
        onKeyDown={handleKeyResize}
      >
        <span className={styles.resizeGrip} aria-hidden="true" />
      </div>

      {leaderPanels}
    </aside>
  );
}
