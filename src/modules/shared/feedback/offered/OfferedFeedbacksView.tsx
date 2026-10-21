import { useState } from 'react';
import { Button, EmptyState, Select } from '@smartleader/ui';
import { MessageCircle } from 'lucide-react';
import { FEEDBACK_TYPES, FEEDBACK_TYPE_LABELS, useGivenFeedbacks } from './data/feedbacks';
import { FeedbackCard } from './components/FeedbackCard';
import { GiveFeedbackModal } from './components/GiveFeedbackModal';
import styles from './OfferedFeedbacksView.module.css';

const ALL_TYPES = 'all';

const TYPE_FILTER_OPTIONS = [
  { value: ALL_TYPES, label: 'Todos os tipos' },
  ...FEEDBACK_TYPES.map((type) => ({ value: type, label: FEEDBACK_TYPE_LABELS[type] })),
];

/**
 * Feedbacks > Oferecidos · réplica da linha do tempo do Smartleader atual, com
 * filtro por tipo e "Novo feedback". Encaixa na casca pelo `LEAF_SCREENS`.
 */
export function OfferedFeedbacksView() {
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
