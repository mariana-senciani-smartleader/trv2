import { useState } from 'react';
import { Button, Modal, Select } from '@smartleader/ui';
import { CircleAlert } from 'lucide-react';

import type { PlanGoal } from '../types';
import styles from '../styles/plan.module.css';

const MONTH_LABEL = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

/** Meses do ciclo vigente · o card limita a referência ao intervalo do ciclo. */
function cycleMonths(year: number) {
  return MONTH_LABEL.map((label, i) => ({
    value: `${year}-${String(i + 1).padStart(2, '0')}`,
    label: `${label} de ${year}`,
  }));
}

interface CloseGoalModalProps {
  open: boolean;
  goal: PlanGoal | null;
  cycleYear: number;
  onClose: () => void;
  onConfirm: (input: { referenceMonth: string; reason: string }) => void;
}

/* Encerrar meta · pede mês de referência e justificativa, e avisa das duas
   consequências que o card manda informar antes de confirmar: o resultado é
   preservado até o mês escolhido, e a meta não volta depois que uma meta nova
   for cadastrada no plano. */
export function CloseGoalModal({
  open,
  goal,
  cycleYear,
  onClose,
  onConfirm,
}: CloseGoalModalProps) {
  const months = cycleMonths(cycleYear);
  const [referenceMonth, setReferenceMonth] = useState(months[0].value);
  const [reason, setReason] = useState('');

  const canConfirm = reason.trim().length > 0;

  const handleConfirm = () => {
    if (!canConfirm) return;
    onConfirm({ referenceMonth, reason: reason.trim() });
    setReason('');
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      featuredIcon={<CircleAlert size={20} strokeWidth={2} />}
      featuredIconVariant="warning"
      headerType="horizontalLeftAligned"
      divider
      title="Encerrar meta"
      subtitle={goal ? `${goal.code}${goal.title ? ` · ${goal.title}` : ''}` : undefined}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleConfirm} disabled={!canConfirm}>
            Encerrar meta
          </Button>
        </>
      }
    >
      <div className={styles.modalFields}>
        <Select
          id="close-goal-reference-month"
          label="Mês de referência"
          required
          hint="Limitado ao intervalo do ciclo vigente."
          value={referenceMonth}
          options={months}
          onChange={setReferenceMonth}
        />

        <label>
          <span
            style={{
              display: 'block',
              marginBottom: 6,
              fontSize: 'var(--sl-text-sm)',
              fontWeight: 500,
              color: 'var(--sl-text-secondary)',
            }}
          >
            Justificativa *
          </span>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="Descreva o motivo do encerramento (ex. mudança de área ou de cargo)."
            style={{
              width: '100%',
              padding: 'var(--sl-spacing-md)',
              border: '1px solid var(--sl-border-primary)',
              borderRadius: 'var(--sl-radius-md)',
              background: 'var(--sl-bg-primary)',
              color: 'var(--sl-text-primary)',
              fontFamily: 'var(--sl-font-family-body)',
              fontSize: 'var(--sl-text-sm)',
              resize: 'vertical',
            }}
          />
        </label>

        <p className={styles.modalWarning}>
          O resultado apurado até o mês de referência é preservado e os meses seguintes deixam de
          apurar. O peso da meta é liberado para o cadastro de novas metas. A meta não poderá ser
          reaberta depois que uma nova meta for cadastrada no plano.
        </p>
      </div>
    </Modal>
  );
}
