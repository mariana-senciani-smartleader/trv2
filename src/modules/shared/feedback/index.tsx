import { useState, type ReactNode } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router';
import { Button, ContentContainer, EmptyState, Icon, ModuleHeader, SubHeader } from '@smartleader/ui';
import { useNavigation } from '../../../hooks/useNavigation';
import { useNavigationItems } from '../../../hooks/useNavigationItems';
import { useProfile } from '../../../hooks/useProfile';
import { BadgesSheet } from './badges/components/BadgesSheet';
import { ReservedSheet } from './components/ReservedSheet';
import { OfferedFeedbacksView } from './offered/OfferedFeedbacksView';
import { ReportsPanel } from './reports/ReportsPanel';
import { canManageFeedbackModule } from './rules/access';
import {
  feedbackLeafPath,
  feedbackSections,
  parseFeedbackLeaf,
  sectionForLeaf,
  type FeedbackLeaf,
  type FeedbackSectionLeaf,
} from './paths';
import styles from './FeedbackModule.module.css';

/**
 * Folhas com tela no Nutshell · cada assunto do módulo encaixa a sua aqui. As
 * outras mostram o aviso de não migrado, pra estrutura da tela ficar inteira.
 */
const LEAF_SCREENS: Partial<Record<FeedbackLeaf, () => ReactNode>> = {
  'fb-relatorios': () => <ReportsPanel />,
  'fb-oferecidos': () => <OfferedFeedbacksView />,
};

/** Gavetas do cabeçalho · valem pro módulo inteiro. */
type HeaderSheet = 'settings' | 'badges';

function NotMigrated({ name }: { name: string }) {
  return (
    <EmptyState
      icon={<Icon name="tool-02" size={24} />}
      title={`${name} ainda não está no Nutshell`}
      subtitle="Esta parte ainda não foi construída neste protótipo."
    />
  );
}

function LeafScreen({ leaf }: { leaf: FeedbackSectionLeaf }) {
  const known = parseFeedbackLeaf(leaf.id);
  const screen = known ? LEAF_SCREENS[known] : undefined;
  return screen ? screen() : <NotMigrated name={leaf.label} />;
}

/**
 * Tela do módulo · as abas do cabeçalho são os itens do menu de Feedback do
 * perfil, na mesma ordem (admin: Resultados, Feedbacks · líder: Feedbacks,
 * Resultados, Assinaturas · colaborador: Feedbacks, Assinaturas). Dentro de um
 * grupo, as folhas viram abas de pasta. Configurações e Emblemas valem pro módulo
 * inteiro, por isso ficam na faixa das abas, e só o admin vê.
 */
function FeedbackHome() {
  const { activeSubNavId } = useNavigation();
  const nav = useNavigationItems();
  const { currentProfile } = useProfile();
  const navigate = useNavigate();
  const [openSheet, setOpenSheet] = useState<HeaderSheet | null>(null);

  const sections = feedbackSections(nav);
  const section = sectionForLeaf(sections, activeSubNavId);
  const canManage = canManageFeedbackModule(currentProfile);

  if (sections.length === 0) {
    return (
      <ContentContainer>
        <NotMigrated name="Feedback" />
      </ContentContainer>
    );
  }
  /* Sem folha na URL, ou com folha de outro perfil · cai na primeira do menu. */
  if (!section) return <Navigate to={feedbackLeafPath(sections[0].leaves[0].id)} replace />;
  const leaf = section.leaves.find((item) => item.id === activeSubNavId) ?? section.leaves[0];

  const goToSection = (label: string) => {
    const next = sections.find((item) => item.label === label);
    if (next) navigate(feedbackLeafPath(next.leaves[0].id));
  };
  const goToLeaf = (label: string) => {
    const next = section.leaves.find((item) => item.label === label);
    if (next) navigate(feedbackLeafPath(next.id));
  };
  const closeSheet = () => setOpenSheet(null);

  return (
    <>
      <ModuleHeader
        title="Módulo de Feedbacks"
        subtitle="Promova uma cultura de melhoria contínua com feedbacks rápidos e constantes."
        tabs={sections.map((item) => ({ label: item.label, active: item.id === section.id }))}
        onTabChange={goToSection}
        tabsTrailing={
          canManage ? (
            <div className={styles.moduleActions}>
              <Button variant="secondary" size="sm" onClick={() => setOpenSheet('settings')}>
                Configurações
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setOpenSheet('badges')}>
                Emblemas
              </Button>
            </div>
          ) : undefined
        }
      />

      <div className={styles.body}>
        {section.standalone ? (
          <ContentContainer>
            <LeafScreen leaf={leaf} />
          </ContentContainer>
        ) : (
          <SubHeader
            variant="tabs"
            tabs={section.leaves.map((item) => ({ label: item.label, active: item.id === leaf.id }))}
            onTabClick={goToLeaf}
          >
            <LeafScreen leaf={leaf} />
          </SubHeader>
        )}
      </div>

      {/* Cada gaveta é trocada pela de verdade quando a tela dela chegar (mesmo open/onClose). */}
      {canManage && (
        <>
          <ReservedSheet open={openSheet === 'settings'} onClose={closeSheet} title="Configurações" />
          <BadgesSheet open={openSheet === 'badges'} onClose={closeSheet} />
        </>
      )}
    </>
  );
}

/**
 * Feedback (`/feedback/*`), todos os perfis. Aba e folha vêm da URL; o relatório
 * aberto é o segundo nível da folha Relatórios (`reports/:reportId`).
 */
export default function FeedbackModule() {
  return (
    <Routes>
      <Route path="reports/:reportId" element={<FeedbackHome />} />
      <Route path="*" element={<FeedbackHome />} />
    </Routes>
  );
}
