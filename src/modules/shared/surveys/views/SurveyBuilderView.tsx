import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { Button, ContentContainer, EmptyState, Icon, Tag, type IconName } from '@smartleader/ui';
import { useNavigation } from '../../../../hooks/useNavigation';
import { useProfile } from '../../../../hooks/useProfile';
import { SurveyHeader, SurveyMetaItem, SurveyTagMenu } from '../components/SurveyHeader';
import { SurveyPreviewModal } from '../components/SurveyPreviewModal';
import { SurveyUnavailable } from '../components/SurveyUnavailable';
import { STATUS_TAGS } from '../components/statusTags';
import { getSurveyDraft } from '../data/drafts';
import { recordSurveyEvent } from '../data/telemetry';
import {
  BUILDER_SECTIONS,
  BUILDER_SECTION_LABELS,
  parseBuilderSection,
  surveySectionPath,
  type BuilderSection,
} from '../paths';
import {
  SURVEY_CADENCE_LABELS,
  SURVEY_PREVIEW_EVENTS,
  SURVEY_STATUS_LABELS,
  SURVEY_TYPE_BADGE_LABELS,
  canEditSurvey,
  formatOpenPeriod,
  formatSurveyPeriod,
} from '../rules';
import type { SurveyDraft } from '../types';
import styles from './SurveyBuilderView.module.css';

const SECTION_ICONS: Record<BuilderSection, IconName> = {
  settings: 'settings-01',
  questions: 'message-question-square',
  participants: 'users-01',
};

function sectionTitle(section: BuilderSection, draft: SurveyDraft): string {
  switch (section) {
    case 'settings':
      return 'Configurações da pesquisa';
    case 'questions':
      return draft.questionCount === 1 ? '1 questão configurada' : `${draft.questionCount} questões configuradas`;
    case 'participants':
      return 'Participantes da pesquisa';
  }
}

/** Pulso aberto no formato do Smartleader atual ("07/10/2026 - agora"). */
function pulseLabel(draft: SurveyDraft): string {
  return draft.period.endsAt ? formatSurveyPeriod(draft.period) : formatOpenPeriod(draft.period.startsAt);
}

/**
 * Construtor de uma pesquisa em construção · cabeçalho do Smartleader atual
 * (Testar pesquisa, Ativar pesquisa, Status/Cadência/Pulsos) mais o botão
 * Pré-visualizar do card 86ajbnkmd. O conteúdo das abas não foi portado: cada
 * aba mostra um aviso e a pesquisa finge estar configurada pra prévia.
 */
export default function SurveyBuilderView() {
  const { surveyId = '', section: sectionParam } = useParams();
  const { currentProfile } = useProfile();
  const { navigateTo } = useNavigation();
  const navigate = useNavigate();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [pulseMenuOpen, setPulseMenuOpen] = useState(false);
  const result = useMemo(() => getSurveyDraft(surveyId, currentProfile), [surveyId, currentProfile]);

  if (result.status !== 'ok') return <SurveyUnavailable reason={result.status} />;

  const section = parseBuilderSection(sectionParam);
  if (!section) return <Navigate to={surveySectionPath(surveyId, 'settings')} replace />;

  const { draft } = result;
  const status = STATUS_TAGS[draft.status];
  const canPreview = canEditSurvey(currentProfile);
  const pulse = { id: 'current', label: pulseLabel(draft) };

  const changeTab = (label: string) => {
    const next = BUILDER_SECTIONS.find((item) => BUILDER_SECTION_LABELS[item] === label);
    if (next) navigate(surveySectionPath(surveyId, next));
  };

  /* DoD: a abertura da prévia vai pro log (quem, qual pesquisa · o quando é carimbado no registro). */
  const openPreview = () => {
    recordSurveyEvent({ name: SURVEY_PREVIEW_EVENTS.opened, surveyId, profile: currentProfile });
    setPreviewOpen(true);
  };

  return (
    <>
      <SurveyHeader
        title={draft.name}
        typeLabel={SURVEY_TYPE_BADGE_LABELS[draft.type]}
        onBack={() => navigateTo('pesquisas')}
        tabs={BUILDER_SECTIONS.map((item) => ({
          label: BUILDER_SECTION_LABELS[item],
          badge: item === 'questions' ? draft.questionCount : undefined,
        }))}
        activeTab={BUILDER_SECTION_LABELS[section]}
        onTabChange={changeTab}
        actions={
          <>
            {canPreview && (
              <Button variant="secondary" iconLeading={<Icon name="eye" size={20} />} onClick={openPreview}>
                Pré-visualizar
              </Button>
            )}
            <Button variant="secondary" iconLeading={<Icon name="beaker-02" size={20} />}>
              Testar pesquisa
            </Button>
            <Button variant="primary" iconLeading={<Icon name="play-circle" size={20} />}>
              Ativar pesquisa
            </Button>
          </>
        }
        meta={
          <>
            <SurveyMetaItem label="Status">
              <Tag size="sm" color={status.color} icon={status.dot ? 'dot' : 'false'}>
                {SURVEY_STATUS_LABELS[draft.status]}
              </Tag>
            </SurveyMetaItem>

            <SurveyMetaItem label="Cadência da pesquisa">
              <Tag size="sm" color="purple" leadingIcon={<Icon name="clock" size={12} />}>
                {SURVEY_CADENCE_LABELS[draft.cadence]}
              </Tag>
            </SurveyMetaItem>

            <SurveyMetaItem label="Pulsos da pesquisa">
              <Tag
                size="sm"
                color="warning"
                leadingIcon={<Icon name="calendar" size={12} />}
                action="dropdown"
                open={pulseMenuOpen}
                onOpenChange={setPulseMenuOpen}
                dropdownContent={
                  <SurveyTagMenu options={[pulse]} selectedIds={[pulse.id]} onSelect={() => setPulseMenuOpen(false)} />
                }
              >
                {pulse.label}
              </Tag>
            </SurveyMetaItem>
          </>
        }
      />

      <div className={styles.body}>
        <ContentContainer>
          <EmptyState
            icon={<Icon name={SECTION_ICONS[section]} size={24} />}
            title={sectionTitle(section, draft)}
            subtitle="O conteúdo desta aba não faz parte do protótipo. A pesquisa já vem configurada para a pré-visualização."
          />
        </ContentContainer>
      </div>

      {canPreview && <SurveyPreviewModal open={previewOpen} draft={draft} onClose={() => setPreviewOpen(false)} />}
    </>
  );
}
