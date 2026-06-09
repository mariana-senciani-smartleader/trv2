import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@smartleader/ui';
import { useMetasViewProfile } from '../../../../hooks/useMetasViewProfile';
import CycleProgressRing from './CycleProgressRing';
import CycleFormModal from './modals/CycleFormModal';
import styles from '../styles/hierarchy.module.css';

/**
 * Estado da tela de OKR quando não há ciclo ativo (nenhum ciclo cadastrado ou
 * todos excluídos). Mantém o anel de progresso visível (zerado) e oferece o
 * "Criar ciclo" como PRIMEIRA criação possível · OKRs e KRs vivem dentro do
 * ciclo, então a árvore/criações ficam indisponíveis até existir um ciclo.
 * Criar ciclo é ação de Admin · demais perfis só veem a mensagem.
 */
interface CycleEmptyStateProps {
  /** Chamado após criar o ciclo · usado pra redirecionar à tab OKR (criar OKRs). */
  onCreated?: () => void;
}

export default function CycleEmptyState({ onCreated }: CycleEmptyStateProps) {
  const viewProfile = useMetasViewProfile();
  const isAdmin = viewProfile === 'admin';
  const [cycleModalOpen, setCycleModalOpen] = useState(false);

  return (
    <div className={styles.cycleEmpty}>
      <CycleProgressRing value={0} size={96} stroke={8} />
      <div className={styles.cycleEmptyText}>
        <p className={styles.cycleEmptyTitle}>Nenhum ciclo ativo</p>
        <p className={styles.cycleEmptySubtitle}>
          {isAdmin
            ? 'Crie um ciclo para começar · OKRs e KRs vivem dentro de um ciclo.'
            : 'Aguarde o Admin criar um ciclo · OKRs e KRs vivem dentro de um ciclo.'}
        </p>
      </div>
      {isAdmin && (
        <Button
          variant="primary"
          size="md"
          iconLeading={<Plus size={16} strokeWidth={2} />}
          onClick={() => setCycleModalOpen(true)}
        >
          Criar ciclo
        </Button>
      )}

      <CycleFormModal
        open={cycleModalOpen}
        onClose={() => setCycleModalOpen(false)}
        onSaved={() => onCreated?.()}
      />
    </div>
  );
}
