import { useState, type CSSProperties } from 'react';
import { Avatar, Icon, Select } from '@smartleader/ui';
import type { Person } from '../../data/types';
import {
  COMPETENCY_SCORES,
  CYCLE_LABEL,
  CYCLE_SCORES,
  QUALITATIVE_FEEDBACKS,
} from '../../data/mock';
import { useFlow } from '../../hooks/useFlow';
import styles from './ProfilePanel.module.css';

/** Estágio de cada etapa da timeline. */
export type StepState = 'done' | 'active' | 'pending';

export interface ProfilePanelStep {
  label: string;
  state: StepState;
}

/** Cor + rótulo de banda a partir de uma nota 0..10. */
function scoreTone(v: number): { color: string; label: string } {
  if (v >= 9) return { color: 'var(--sl-success-500)', label: 'Excelente' };
  if (v >= 7.5) return { color: 'var(--sl-success-500)', label: 'Bom' };
  if (v >= 6) return { color: 'var(--sl-warning-500)', label: 'Regular' };
  return { color: 'var(--sl-error-500)', label: 'Atenção' };
}

const numberBR = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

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

export interface ProfileResultsProps {
  person: Person;
  /** Abre a autoavaliação (líder) · fecha o popover ao acionar. */
  onOpenSelf?: () => void;
  /** Abre o relatório consolidado (líder). */
  onOpenConsolidated?: () => void;
}

/** Conteúdo de resultados do avaliado · exibido no popover do chip de perfil. */
export function ProfileResults({ person, onOpenSelf, onOpenConsolidated }: ProfileResultsProps) {
  const { relation, anonymized, toggleAnonymized } = useFlow();
  const isLeader = relation === 'leader';

  const [openSection, setOpenSection] = useState<string | null>('feedbacks');
  const [year, setYear] = useState('2026');

  const badgeLabel = isLeader ? 'Equipe' : 'Autoavaliação';
  const displayName = anonymized ? 'Avaliado(a)' : person.name;
  const displayRole = anonymized ? '••••••••' : person.role;
  const firstName = displayName.split(' ')[0];

  const avatarNode = anonymized ? (
    <span className={styles.blob} aria-hidden="true" />
  ) : (
    <Avatar size="md" src={person.avatarUrl} alt={person.name} />
  );

  return (
    <div className={styles.popoverBody}>
      <div className={styles.popoverHead}>
        <span className={styles.identityAvatar}>{avatarNode}</span>
        <span className={styles.identityText}>
          <span className={styles.selfBadge} data-variant={isLeader ? 'team' : 'self'}>
            {badgeLabel}
          </span>
          <span className={styles.name}>{displayName}</span>
          <span className={styles.role}>{displayRole}</span>
        </span>
        {isLeader && (
          <button
            type="button"
            className={styles.iconBtn}
            onClick={toggleAnonymized}
            aria-label={anonymized ? 'Mostrar identidade' : 'Ocultar identidade'}
            aria-pressed={anonymized}
          >
            <Icon name={anonymized ? 'eye-off' : 'eye'} size={18} />
          </button>
        )}
      </div>

      <div className={styles.resultsInline}>
        <div className={styles.resultsHeader}>
          <span className={styles.resultsTitle}>Resultados de {displayName}</span>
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

        {/* Resultado geral · medidores por origem. */}
        <section className={styles.overall}>
          <div className={styles.overallHead}>
            <span className={styles.blockTitle}>
              <Icon name="bar-chart-square-02" size={16} /> Resultado geral
            </span>
            <span className={styles.cycleTag}>{CYCLE_LABEL}</span>
          </div>
          <div className={styles.gauges}>
            {CYCLE_SCORES.map((s) => {
              const tone = scoreTone(s.value);
              return (
                <div key={s.key} className={styles.gaugeCell}>
                  <div
                    className={styles.gauge}
                    style={
                      {
                        '--gauge-color': tone.color,
                        '--gauge-pct': `${s.value * 10}`,
                      } as CSSProperties
                    }
                  >
                    <span className={styles.gaugeInner}>{numberBR(s.value)}</span>
                  </div>
                  <span className={styles.gaugeLabel}>{s.label}</span>
                  <span className={styles.gaugeBand} style={{ color: tone.color }}>
                    {tone.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Competências avaliadas · barras + variação. */}
        <section className={styles.competencies}>
          <span className={styles.blockTitle}>
            <Icon name="award-03" size={16} /> Competências avaliadas
          </span>
          <ul className={styles.compList}>
            {COMPETENCY_SCORES.map((c) => {
              const tone = scoreTone(c.score);
              const up = c.delta > 0;
              const flat = c.delta === 0;
              const deltaColor = flat
                ? 'var(--sl-text-tertiary)'
                : up
                  ? 'var(--sl-success-600)'
                  : 'var(--sl-error-500)';
              return (
                <li key={c.name} className={styles.compRow}>
                  <div className={styles.compTop}>
                    <span className={styles.compName}>{c.name}</span>
                    <span className={styles.compScore}>{numberBR(c.score)}</span>
                    <span className={styles.compDelta} style={{ color: deltaColor }}>
                      <Icon name={flat ? 'minus' : up ? 'arrow-up-right' : 'arrow-down-right'} size={12} />
                      {flat ? '0.0' : `${up ? '+' : '−'}${numberBR(Math.abs(c.delta))}`}
                    </span>
                  </div>
                  <span className={styles.compBar}>
                    <span
                      className={styles.compFill}
                      style={{ width: `${c.score * 10}%`, background: tone.color }}
                    />
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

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
      </div>

      {/* Feedbacks qualitativos */}
      <section className={styles.qualitative}>
        <p className={styles.qualitativeHead}>
          <Icon name="message-circle-01" size={16} /> Feedbacks qualitativos
        </p>
        <ul className={styles.quoteList}>
          {QUALITATIVE_FEEDBACKS.map((f, i) => (
            <li key={i} className={styles.quoteItem}>
              <p className={styles.quoteText}>“{f.quote.replace('{name}', firstName)}”</p>
              <span className={styles.quoteAuthor}>
                — {f.author}, {f.role}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {isLeader && (
        <div className={styles.leaderActions}>
          <button type="button" className={styles.leaderBtn} onClick={onOpenSelf}>
            <Icon name="user-check-01" size={16} /> Ver Autoavaliação
          </button>
          <button type="button" className={styles.leaderBtn} onClick={onOpenConsolidated}>
            <Icon name="file-05" size={16} /> Ver relatório consolidado
          </button>
        </div>
      )}
    </div>
  );
}
