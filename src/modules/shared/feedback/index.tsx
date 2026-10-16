import { useState } from 'react';
import { Button, ContentContainer, EmptyState, Icon, ModuleHeader } from '@smartleader/ui';
import { Award, MessageSquarePlus } from 'lucide-react';
import { useNavigation } from '../../../hooks/useNavigation';
import { useProfile } from '../../../hooks/useProfile';
import { useBadges } from './data/badges';
import { personById, useGivenFeedbacks } from './data/feedbacks';
import { BadgeArt } from './components/BadgeArt';
import { BadgesSheet } from './components/BadgesSheet';
import { GiveFeedbackModal } from './components/GiveFeedbackModal';
import styles from './FeedbackModule.module.css';

const DATE_FORMAT = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

function formatDate(iso: string) {
  return DATE_FORMAT.format(new Date(`${iso}T12:00:00`));
}

/** Feedback > Feedbacks > Oferecidos · lista enxuta pra exercitar o emblema concedido. */
function GivenFeedbacks() {
  const feedbacks = useGivenFeedbacks();
  const badges = useBadges();
  /* Incrementa a cada abertura · remonta o formulário limpo. */
  const [giveKey, setGiveKey] = useState(0);
  const [giving, setGiving] = useState(false);

  function openGive() {
    setGiveKey((key) => key + 1);
    setGiving(true);
  }

  return (
    <ContentContainer>
      <div className={styles.listHeader}>
        <h2 className={styles.listTitle}>Feedbacks oferecidos</h2>
        <Button variant="primary" iconLeading={<MessageSquarePlus size={16} />} onClick={openGive}>
          Oferecer feedback
        </Button>
      </div>

      {feedbacks.length === 0 ? (
        <EmptyState icon={<MessageSquarePlus size={24} />} title="Nenhum feedback oferecido" />
      ) : (
        <ul className={styles.list}>
          {feedbacks.map((feedback) => {
            const badge = badges.find((item) => item.id === feedback.badgeId);
            return (
              <li key={feedback.id} className={styles.item}>
                <div className={styles.itemMain}>
                  <span className={styles.itemPerson}>{personById(feedback.personId)?.name}</span>
                  <p className={styles.itemMessage}>{feedback.message}</p>
                  <span className={styles.itemDate}>{formatDate(feedback.date)}</span>
                </div>
                {badge && (
                  <div className={styles.itemBadge}>
                    <BadgeArt artwork={badge.artwork} imageUrl={badge.imageUrl} size="sm" />
                    <span>{badge.name}</span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {giving && <GiveFeedbackModal key={giveKey} open onClose={() => setGiving(false)} />}
    </ContentContainer>
  );
}

/**
 * Feedback (`/feedback/*`) · todos os perfis. Só "Oferecidos" tem tela; o admin
 * tem o botão "Emblemas" no cabeçalho, que abre o drawer de gestão.
 */
export default function FeedbackModule() {
  const { activeSubNavId } = useNavigation();
  const { currentProfile } = useProfile();
  const [badgesOpen, setBadgesOpen] = useState(false);
  const isAdmin = currentProfile === 'admin' || currentProfile === 'superadmin';

  return (
    <>
      <ModuleHeader
        title="Módulo de Feedback"
        subtitle="Promova uma cultura de feedback contínuo e reconheça comportamentos com emblemas."
        titleTrailing={
          isAdmin ? (
            <Button variant="secondary" iconLeading={<Award size={16} />} onClick={() => setBadgesOpen(true)}>
              Emblemas
            </Button>
          ) : undefined
        }
      />

      <div className={styles.body}>
        {activeSubNavId === 'fb-oferecidos' ? (
          <GivenFeedbacks />
        ) : (
          <ContentContainer>
            <EmptyState
              icon={<Icon name="tool-02" size={24} />}
              title="Esta tela ainda não está no Nutshell"
              subtitle="Neste protótipo, a tela construída é Feedbacks > Oferecidos."
            />
          </ContentContainer>
        )}
      </div>

      {isAdmin && <BadgesSheet open={badgesOpen} onClose={() => setBadgesOpen(false)} />}
    </>
  );
}
