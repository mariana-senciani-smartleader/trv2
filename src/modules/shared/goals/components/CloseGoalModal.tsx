import { useState } from 'react';
import { Button, Modal, Select, Textarea } from '@smartleader/ui';
import { CircleAlert } from 'lucide-react';

import { cycleMonths } from '../rules';
import type { PlanGoal } from '../types';
import styles from '../styles/plan.module.css';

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

        {/* `Textarea` do DS · ele existe desde a 0.33 (NutBook › Legacy ›
            Textarea). O `<textarea>` cru que estava aqui ficava sem o anel de
            foco do pacote (no escuro saía o contorno padrão do navegador) e sem
            o `aria-required` que o `required` traz. */}
        <Textarea
          id="close-goal-reason"
          label="Justificativa"
          required
          /* O `required` do DS só desenha o asterisco no rótulo · medido, ele não
             chega ao elemento. Então o `aria-required` vai à mão, senão o leitor
             de tela não sabe que o campo é obrigatório. Registrado em
             `.sml-ui-pending/2026-11-18-textarea-required.md`. */
          aria-required="true"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Descreva o motivo do encerramento (ex. mudança de área ou de cargo)."
        />

        <p className={styles.modalWarning}>
          O resultado apurado até o mês de referência é preservado e os meses seguintes deixam de
          apurar. O peso da meta é liberado para o cadastro de novas metas. A meta não poderá ser
          reaberta depois que uma nova meta for cadastrada no plano.
        </p>
      </div>
    </Modal>
  );
}
