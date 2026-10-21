import { useState } from 'react';
import { Navigate } from 'react-router';
import { Button, EmptyState, Icon, ModuleHeader, Select, SubHeader } from '@smartleader/ui';
import { MessageCircle } from 'lucide-react';
import { getNavItemsForProfile, type SubMenuItem } from '../../../config/navigation';
import { pathForSub } from '../../../config/navigation/routes';
import { useNavigation } from '../../../hooks/useNavigation';
import { useProfile } from '../../../hooks/useProfile';
import { FEEDBACK_TYPES, FEEDBACK_TYPE_LABELS, useGivenFeedbacks } from './data/feedbacks';
import { BadgesSheet } from './components/BadgesSheet';
import { FeedbackCard } from './components/FeedbackCard';
import { GiveFeedbackModal } from './components/GiveFeedbackModal';
import styles from './FeedbackModule.module.css';

const MODULE_ID = 'feedback';
const DEFAULT_LEAF = 'fb-oferecidos';
const ALL_TYPES = 'all';

const TYPE_FILTER_OPTIONS = [
  { value: ALL_TYPES, label: 'Todos os tipos' },
  ...FEEDBACK_TYPES.map((type) => ({ value: type, label: FEEDBACK_TYPE_LABELS[type] })),
];

/** Grupos do menu do Feedback · viram as abas do cabeçalho (Resultados, Feedbacks). */
const HEADER_GROUPS = [
  { id: 'resultados-fb', label: 'Resultados' },
  { id: 'feedbacks-group', label: 'Feedbacks' },
] as const;

/** Feedbacks > Oferecidos · linha do tempo com filtro por tipo e "Novo feedback". */
function GivenFeedbacks() {
  const feedbacks = useGivenFeedbacks();
  const [typeFilter, setTypeFilter] = useState(ALL_TYPES);
  /* Incrementa a cada abertura · remonta o formulário limpo. */
  const [giveKey, setGiveKey] = useState(0);
  const [giving, setGiving] = useState(false);

  const visible = typeFilter === ALL_TYPES ? feedbacks : feedbacks.filter((item) => item.type === typeFilter);

  function openGive() {
    setGiveKey((key) => key + 1);
    setGiving(true);
  }

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>Oferecidos</h2>
        <div className={styles.panelActions}>
          <div className={styles.typeFilter}>
            <Select
              id="feedback-type-filter"
              ariaLabel="Filtrar por tipo"
              options={TYPE_FILTER_OPTIONS}
              value={typeFilter}
              onChange={setTypeFilter}
            />
          </div>
          <Button variant="primary" iconLeading={<MessageCircle size={16} />} onClick={openGive}>
            Novo feedback
          </Button>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={<MessageCircle size={24} />} title="Nenhum feedback oferecido" />
      ) : (
        <ul className={styles.timeline}>
          {visible.map((feedback) => (
            <FeedbackCard key={feedback.id} feedback={feedback} />
          ))}
        </ul>
      )}

      {giving && <GiveFeedbackModal key={giveKey} open onClose={() => setGiving(false)} />}
    </div>
  );
}

/**
 * Feedback (`/feedback/*`) · todos os perfis, layout de Feedbacks do Smartleader
 * atual. As abas do cabeçalho e as abas de pasta saem do menu do perfil, e a aba
 * ativa vem da URL (invariante 16). Só Oferecidos tem tela; o admin tem
 * Configurações e Emblemas ao lado das abas.
 */
export default function FeedbackModule() {
  const { activeSubNavId, navigateToSub } = useNavigation();
  const { currentProfile } = useProfile();
  const [badgesOpen, setBadgesOpen] = useState(false);
  const isAdmin = currentProfile === 'admin' || currentProfile === 'superadmin';

  const nav =
    getNavItemsForProfile(currentProfile).mainNavItems.find((item) => item.id === MODULE_ID) ??
    getNavItemsForProfile('admin').mainNavItems.find((item) => item.id === MODULE_ID);
  const groups = HEADER_GROUPS.flatMap((group) => {
    const item = nav?.subMenu?.find((entry) => entry.id === group.id);
    const children: SubMenuItem[] = item?.children ?? [];
    return children.length > 0 ? [{ ...group, children }] : [];
  });

  if (!activeSubNavId) return <Navigate to={pathForSub(MODULE_ID, DEFAULT_LEAF)} replace />;

  const activeGroup = groups.find((group) => group.children.some((leaf) => leaf.id === activeSubNavId));
  const activeLeaf = activeGroup?.children.find((leaf) => leaf.id === activeSubNavId);

  function goToGroup(label: string) {
    const group = groups.find((item) => item.label === label);
    if (group) navigateToSub(MODULE_ID, group.children[0].id);
  }

  function goToLeaf(label: string) {
    const leaf = activeGroup?.children.find((item) => item.label === label);
    if (leaf) navigateToSub(MODULE_ID, leaf.id);
  }

  return (
    <>
      <ModuleHeader
        title="Módulo de Feedbacks"
        subtitle="Promova uma cultura de melhoria contínua com feedbacks rápidos e constantes."
        tabs={groups.map((group) => ({ label: group.label, active: group.id === activeGroup?.id }))}
        onTabChange={goToGroup}
        tabsTrailing={
          isAdmin ? (
            <div className={styles.headerActions}>
              <Button variant="secondary">Configurações</Button>
              <Button variant="secondary" onClick={() => setBadgesOpen(true)}>
                Emblemas
              </Button>
            </div>
          ) : undefined
        }
      />

      <div className={styles.body}>
        <SubHeader
          variant="tabs"
          tabs={(activeGroup?.children ?? []).map((leaf) => ({ label: leaf.label, active: leaf.id === activeSubNavId }))}
          onTabClick={goToLeaf}
        >
          {activeSubNavId === DEFAULT_LEAF ? (
            <GivenFeedbacks />
          ) : (
            <EmptyState
              icon={<Icon name="tool-02" size={24} />}
              title={`${activeLeaf?.label ?? 'Esta tela'} ainda não está no Nutshell`}
              subtitle="Neste protótipo, a tela construída é Feedbacks > Oferecidos."
            />
          )}
        </SubHeader>
      </div>

      {isAdmin && <BadgesSheet open={badgesOpen} onClose={() => setBadgesOpen(false)} />}
    </>
  );
}
