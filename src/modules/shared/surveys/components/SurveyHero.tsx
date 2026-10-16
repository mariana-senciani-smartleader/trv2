import { useState } from 'react';
import { Button, Icon, Tag } from '@smartleader/ui';
import { SURVEY_CADENCE_LABELS, SURVEY_STATUS_LABELS, formatOpenPeriod, formatPulsePeriod } from '../rules';
import { SURVEY_SECTIONS, SURVEY_SECTION_LABELS, type SurveySection } from '../paths';
import type { SurveyDetail } from '../types';
import { SurveyHeader, SurveyMetaItem, SurveyTagMenu } from './SurveyHeader';
import { STATUS_TAGS } from './statusTags';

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
 * Cabeçalho da pesquisa ativa · ações de pesquisa em andamento e metadados de
 * Resultados (pulso e perguntas) sobre a casca `SurveyHeader`.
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
  const questionOptions = detail.questions.map((question) => ({ id: question.id, label: question.title }));

  const toggleQuestion = (id: string) =>
    setQuestionIds((current) =>
      current.includes(id) ? current.filter((questionId) => questionId !== id) : [...current, id],
    );
  const selectPulse = (id: string) => {
    setPulseId(id);
    setPulseMenuOpen(false);
  };

  const changeTab = (label: string) => {
    const next = SURVEY_SECTIONS.find((item) => SURVEY_SECTION_LABELS[item] === label);
    if (next) onSectionChange(next);
  };

  return (
    <SurveyHeader
      title={detail.survey.name}
      typeLabel="e-NPS/NPS"
      onBack={onBack}
      tabs={SURVEY_SECTIONS.map((item) => ({
        label: SURVEY_SECTION_LABELS[item],
        badge: item === 'questions' ? detail.questions.length : undefined,
      }))}
      activeTab={SURVEY_SECTION_LABELS[section]}
      onTabChange={changeTab}
      actions={
        <>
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
        </>
      }
      meta={
        <>
          <SurveyMetaItem label="Status">
            <Tag size="sm" color={status.color} icon={status.dot ? 'dot' : 'false'}>
              {SURVEY_STATUS_LABELS[detail.status]}
            </Tag>
          </SurveyMetaItem>

          <SurveyMetaItem label="Cadência da pesquisa">
            <Tag size="sm" color="purple" leadingIcon={<Icon name="clock" size={12} />}>
              {SURVEY_CADENCE_LABELS[detail.cadence]}
            </Tag>
          </SurveyMetaItem>

          {detail.pulses.length > 0 && (
            <SurveyMetaItem label="Pulsos da pesquisa">
              <Tag
                size="sm"
                color="warning"
                leadingIcon={<Icon name="calendar" size={12} />}
                action="dropdown"
                open={pulseMenuOpen}
                onOpenChange={setPulseMenuOpen}
                dropdownContent={<SurveyTagMenu options={pulseOptions} selectedIds={[pulseId]} onSelect={selectPulse} />}
              >
                {pulseLabel}
              </Tag>
            </SurveyMetaItem>
          )}

          <SurveyMetaItem label="Selecione perguntas">
            <Tag
              size="sm"
              leadingIcon={<Icon name="message-text-square-01" size={12} />}
              action="dropdown"
              dropdownContent={
                <SurveyTagMenu options={questionOptions} selectedIds={questionIds} onSelect={toggleQuestion} />
              }
            >
              {questionsLabel(questionIds.length)}
            </Tag>
          </SurveyMetaItem>
        </>
      }
    />
  );
}
