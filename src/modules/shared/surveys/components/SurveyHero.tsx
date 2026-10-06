import { useState } from 'react';
import { Badge, Button, Icon, Tabs, Tag } from '@smartleader/ui';
import { formatOpenPeriod, formatPulsePeriod } from '../rules';
import { SURVEY_SECTIONS, SURVEY_SECTION_LABELS, type SurveySection } from '../paths';
import type { SurveyCadence, SurveyDetail, SurveyStatus } from '../types';
import styles from './SurveyHero.module.css';

/* `TagColor` existe no pacote mas o barrel não exporta · subconjunto redeclarado. */
type StatusTone = 'success' | 'warning' | 'gray';

const STATUS_TAGS: Record<SurveyStatus, { label: string; color: StatusTone; dot: boolean }> = {
  active: { label: 'Ativa', color: 'success', dot: true },
  paused: { label: 'Pausada', color: 'warning', dot: false },
  finished: { label: 'Finalizada', color: 'gray', dot: false },
};

const CADENCE_LABELS: Record<SurveyCadence, string> = {
  once: 'Única',
  monthly: 'Mensal',
  quarterly: 'Trimestral',
};

const ALL_PULSES = 'all';

function questionsLabel(count: number): string {
  if (count === 0) return 'Nenhuma pergunta selecionada';
  return count === 1 ? '1 pergunta selecionada' : `${count} perguntas selecionadas`;
}

interface SurveyHeroProps {
  detail: SurveyDetail;
  section: SurveySection;
  onSectionChange: (section: SurveySection) => void;
  onBack: () => void;
}

/**
 * Cabeçalho da pesquisa · hero branco com voltar, título, ações e metadados, mais o
 * cartão de abas de primeiro nível. Ver o comentário do CSS sobre por que não é o
 * `ModuleHeader` do DS direto.
 *
 * Pulso e perguntas selecionados são estado local: o protótipo mostra o seletor,
 * mas nenhum resultado é filtrado por ele ainda (PORT.md §7).
 */
export function SurveyHero({ detail, section, onSectionChange, onBack }: SurveyHeroProps) {
  const [pulseId, setPulseId] = useState(ALL_PULSES);
  const [pulseMenuOpen, setPulseMenuOpen] = useState(false);
  const [questionIds, setQuestionIds] = useState<string[]>([]);

  const status = STATUS_TAGS[detail.status];
  const pulseOptions = [
    { id: ALL_PULSES, label: formatOpenPeriod(detail.startsAt) },
    ...[...detail.pulses]
      .sort((a, b) => b.startsAt.localeCompare(a.startsAt))
      .map((pulse) => ({ id: pulse.id, label: formatPulsePeriod(pulse) })),
  ];
  const pulseLabel = pulseOptions.find((option) => option.id === pulseId)?.label ?? pulseOptions[0].label;

  const toggleQuestion = (id: string) =>
    setQuestionIds((current) =>
      current.includes(id) ? current.filter((questionId) => questionId !== id) : [...current, id],
    );
  const selectPulse = (id: string) => {
    setPulseId(id);
    setPulseMenuOpen(false);
  };

  const tabItems = SURVEY_SECTIONS.map((item) => ({
    label: SURVEY_SECTION_LABELS[item],
    badge: item === 'questions' ? detail.questions.length : undefined,
  }));
  const changeTab = (label: string) => {
    const next = SURVEY_SECTIONS.find((item) => SURVEY_SECTION_LABELS[item] === label);
    if (next) onSectionChange(next);
  };

  return (
    <>
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.leading}>
            <Button
              variant="link-gray"
              size="sm"
              underline="hover"
              iconLeading={<Icon name="chevron-left" size={16} />}
              onClick={onBack}
            >
              Voltar para a lista de Pesquisas
            </Button>
          </div>

          <div className={styles.titleRow}>
            <h1 className={styles.title}>{detail.survey.name}</h1>
            <Badge type="pill-color" color="gray-blue" size="sm">
              e-NPS/NPS
            </Badge>
            <div className={styles.actions}>
              <Button variant="secondary" size="sm" iconOnly aria-label="Compartilhar pesquisa">
                <Icon name="share-02" size={20} />
              </Button>
              <Button variant="secondary" size="sm" iconOnly aria-label="QR Code da pesquisa">
                <Icon name="qr-code-02" size={20} />
              </Button>
              <Button variant="secondary" size="sm">
                Pausar pesquisa
              </Button>
              <Button variant="secondary" size="sm">
                Finalizar pesquisa
              </Button>
              <Button variant="secondary" size="sm">
                Exportar participantes
              </Button>
            </div>
          </div>

          <dl className={styles.meta}>
            <div className={styles.metaItem}>
              <dt className={styles.metaLabel}>Status</dt>
              <dd className={styles.metaValue}>
                <Tag size="sm" color={status.color} icon={status.dot ? 'dot' : 'false'}>
                  {status.label}
                </Tag>
              </dd>
            </div>

            <div className={styles.metaItem}>
              <dt className={styles.metaLabel}>Cadência da pesquisa</dt>
              <dd className={styles.metaValue}>
                <Tag size="sm" color="purple" leadingIcon={<Icon name="clock" size={12} />}>
                  {CADENCE_LABELS[detail.cadence]}
                </Tag>
              </dd>
            </div>

            {detail.pulses.length > 0 && (
              <div className={styles.metaItem}>
                <dt className={styles.metaLabel}>Pulsos da pesquisa</dt>
                <dd className={styles.metaValue}>
                  <Tag
                    size="sm"
                    color="warning"
                    leadingIcon={<Icon name="calendar" size={12} />}
                    action="dropdown"
                    open={pulseMenuOpen}
                    onOpenChange={setPulseMenuOpen}
                    dropdownContent={
                      <div className={styles.menu}>
                        {pulseOptions.map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            role="option"
                            aria-selected={option.id === pulseId}
                            className={styles.menuOption}
                            onClick={() => selectPulse(option.id)}
                          >
                            {option.label}
                            {option.id === pulseId && (
                              <span className={styles.menuCheck} aria-hidden="true">
                                <Icon name="check" size={16} />
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    }
                  >
                    {pulseLabel}
                  </Tag>
                </dd>
              </div>
            )}

            <div className={styles.metaItem}>
              <dt className={styles.metaLabel}>Selecione perguntas</dt>
              <dd className={styles.metaValue}>
                <Tag
                  size="sm"
                  leadingIcon={<Icon name="message-text-square-01" size={12} />}
                  action="dropdown"
                  dropdownContent={
                    <div className={styles.menu}>
                      {detail.questions.map((question) => {
                        const selected = questionIds.includes(question.id);
                        return (
                          <button
                            key={question.id}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            className={styles.menuOption}
                            onClick={() => toggleQuestion(question.id)}
                          >
                            {question.title}
                            {selected && (
                              <span className={styles.menuCheck} aria-hidden="true">
                                <Icon name="check" size={16} />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  }
                >
                  {questionsLabel(questionIds.length)}
                </Tag>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className={styles.tabsCard}>
        <div className={styles.tabsCardInner}>
          <Tabs
            items={tabItems}
            value={SURVEY_SECTION_LABELS[section]}
            onChange={changeTab}
            aria-label="Seções da pesquisa"
          />
        </div>
      </div>
    </>
  );
}
