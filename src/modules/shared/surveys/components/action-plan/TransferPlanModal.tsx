import { useState } from 'react';
import { Button, Icon, Modal, Select } from '@smartleader/ui';
import { ACTION_PLAN_PEOPLE, findPlanPerson } from '../../data/action-plans';
import { assignableResponsibles } from '../../rules';
import type { ActionPlan, ActionPlanViewer, PlanPerson } from '../../types';
import { PersonAvatar } from './PersonLabel';
import styles from './TransferPlanModal.module.css';

export interface TransferChoice {
  responsibleId: string;
}

interface TransferPlanModalProps {
  open: boolean;
  plan: ActionPlan;
  viewer: ActionPlanViewer;
  onCancel: () => void;
  onConfirm: (choice: TransferChoice) => void;
}

/**
 * A pessoa atual entra na lista mesmo desligada, pra o campo não parecer vazio ·
 * habilitada, porque o Select do DS não mostra no campo uma opção desabilitada. As
 * outras opções já vêm só com quem está ativo, então trocar sempre leva a alguém ativo.
 */
function personOptions(people: readonly PlanPerson[], currentId: string) {
  const current = findPlanPerson(currentId);
  const list = current && !people.some((person) => person.id === current.id) ? [current, ...people] : people;
  return list.map((person) => ({
    value: person.id,
    label: person.active ? person.name : `${person.name} (desligado(a))`,
    searchText: `${person.name} ${person.jobTitle}`,
    icon: <PersonAvatar personId={person.id} />,
  }));
}

/**
 * "Transferir plano" · o pedido original da Atlântica: troca SÓ o responsável.
 * Não existe troca de criador (Victor, 13/10/2026): a chave "Responsável pode
 * editar o plano" é do plano e vale pro novo responsável. Transferem o criador e o
 * Admin (este em qualquer plano). Nada do que já foi feito se perde: o histórico
 * é do plano.
 */
export function TransferPlanModal({ open, plan, viewer, onCancel, onConfirm }: TransferPlanModalProps) {
  const [responsibleId, setResponsibleId] = useState(plan.responsibleId);

  return (
    <Modal
      open={open}
      onClose={onCancel}
      size="lg"
      title="Transferir plano"
      subtitle={`“${plan.name}”`}
      featuredIcon={<Icon name="user-right-01" variant="duo" size={24} />}
      actionsType="horizontalRight"
      actions={
        <>
          <Button variant="secondary" size="md" onClick={onCancel}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            size="md"
            disabled={responsibleId === plan.responsibleId}
            onClick={() => onConfirm({ responsibleId })}
          >
            Transferir
          </Button>
        </>
      }
    >
      <div className={styles.body}>
        <Select
          id="action-plan-transfer-responsible"
          label="Novo responsável"
          options={personOptions(assignableResponsibles(viewer, ACTION_PLAN_PEOPLE), plan.responsibleId)}
          value={responsibleId}
          iconLeading={<PersonAvatar personId={responsibleId} />}
          onChange={setResponsibleId}
          hint="O novo responsável recebe o aviso por e-mail e a pendência no Início."
        />
        {plan.responsibleCanEdit && (
          <p className={styles.note}>
            <Icon name="edit-01" size={16} />
            A edição liberada para o responsável continua valendo para quem assumir o plano.
          </p>
        )}
        <p className={styles.note}>
          <Icon name="clock-rewind" size={16} />
          O histórico continua com tudo o que já foi feito, inclusive por quem saiu do plano.
        </p>
      </div>
    </Modal>
  );
}
