import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router';
import { Button, EmptyState, Icon, ModuleHeader, SubHeader } from '@smartleader/ui';
import { useNavigation } from '../../../hooks/useNavigation';
import { ReportsPanel } from './components/ReportsPanel';
import {
  FEEDBACK_GROUPS,
  FEEDBACK_GROUP_LABELS,
  FEEDBACK_LEAF_LABELS,
  GROUP_LEAVES,
  feedbackLeafPath,
  groupForLeaf,
  parseFeedbackLeaf,
  parseFeedbackReportId,
} from './paths';
import styles from './FeedbackModule.module.css';

/** Aba que ainda não foi migrada · existe pra estrutura da tela ficar inteira. */
function NotMigrated({ name }: { name: string }) {
  return (
    <EmptyState
      icon={<Icon name="tool-02" size={24} />}
      title={`${name} ainda não está no Nutshell`}
      subtitle="Esta parte ainda não foi construída neste protótipo."
    />
  );
}

/**
 * Tela do módulo · cabeçalho com os grupos do menu (Resultados, Feedbacks) e,
 * dentro de cada um, as abas de pasta das folhas. Só Relatórios tem tela.
 * Configurações e Emblemas valem pro módulo inteiro, por isso ficam na faixa das
 * abas e não dentro de uma delas.
 */
function FeedbackHome() {
  const { activeSubNavId } = useNavigation();
  const { reportId: reportParam } = useParams();
  const navigate = useNavigate();

  const leaf = parseFeedbackLeaf(activeSubNavId);
  if (!leaf) return <Navigate to={feedbackLeafPath('fb-overview')} replace />;
  const reportId = parseFeedbackReportId(reportParam);
  /* Relatório que não existe (ou ainda não migrado) volta pra lista. */
  if (reportParam !== undefined && !reportId) return <Navigate to={feedbackLeafPath('fb-relatorios')} replace />;

  const group = groupForLeaf(leaf);

  const goToGroup = (label: string) => {
    const next = FEEDBACK_GROUPS.find((item) => FEEDBACK_GROUP_LABELS[item] === label);
    if (next) navigate(feedbackLeafPath(GROUP_LEAVES[next][0]));
  };
  const goToLeaf = (label: string) => {
    const next = GROUP_LEAVES[group].find((item) => FEEDBACK_LEAF_LABELS[item] === label);
    if (next) navigate(feedbackLeafPath(next));
  };

  return (
    <>
      <ModuleHeader
        title="Módulo de Feedbacks"
        subtitle="Promova uma cultura de melhoria contínua com feedbacks rápidos e constantes."
        tabs={FEEDBACK_GROUPS.map((item) => ({ label: FEEDBACK_GROUP_LABELS[item], active: item === group }))}
        onTabChange={goToGroup}
        tabsTrailing={
          <div className={styles.moduleActions}>
            <Button variant="secondary" size="sm">
              Configurações
            </Button>
            <Button variant="secondary" size="sm">
              Emblemas
            </Button>
          </div>
        }
      />

      <div className={styles.body}>
        <SubHeader
          variant="tabs"
          tabs={GROUP_LEAVES[group].map((item) => ({ label: FEEDBACK_LEAF_LABELS[item], active: item === leaf }))}
          onTabClick={goToLeaf}
        >
          {leaf === 'fb-relatorios' ? <ReportsPanel reportId={reportId} /> : <NotMigrated name={FEEDBACK_LEAF_LABELS[leaf]} />}
        </SubHeader>
      </div>
    </>
  );
}

/**
 * Feedback do admin (`/feedback/*`). Grupo e aba vêm da URL; o relatório aberto
 * é o segundo nível da folha Relatórios (`reports/:reportId`).
 */
export default function FeedbackModule() {
  return (
    <Routes>
      <Route path="reports/:reportId" element={<FeedbackHome />} />
      <Route path="*" element={<FeedbackHome />} />
    </Routes>
  );
}
