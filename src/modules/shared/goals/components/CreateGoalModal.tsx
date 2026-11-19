import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button, Input, Modal, Select } from '@smartleader/ui';

import styles from '../styles/plan.module.css';

const UNIT_OPTIONS = [
  { value: 'UN', label: 'UN · unidade' },
  { value: 'R$', label: 'R$ · reais' },
  { value: 'US$', label: 'US$ · dólares' },
  { value: '%', label: '% · percentual' },
];

interface CreateGoalModalProps {
  /** Peso liberado pelas metas encerradas · vira o valor inicial. */
  freeWeight: number;
  /** Soma atual dos pesos do plano · mostrada porque pode passar de 100. */
  currentTotal: number;
  onClose: () => void;
  onConfirm: (input: { title: string; weightPercent: number; unit: string }) => void;
}

/* Criar meta no plano · cenário 4 do card 86ak6ehbg.
 *
 * O aviso sobre reativação não é decoração: criar a meta é o que torna o
 * encerramento definitivo (cenário 7). Quem confirma aqui precisa saber disso
 * ANTES, porque depois não há desfazer. */
export function CreateGoalModal({
  freeWeight,
  currentTotal,
  onClose,
  onConfirm,
}: CreateGoalModalProps) {
  const [title, setTitle] = useState('');
  const [weight, setWeight] = useState(String(freeWeight));
  const [unit, setUnit] = useState('UN');

  const weightNumber = Number(weight);
  const canConfirm = title.trim().length > 0 && weightNumber > 0;
  const newTotal = currentTotal + (Number.isFinite(weightNumber) ? weightNumber : 0);

  return (
    <Modal
      open
      onClose={onClose}
      size="md"
      featuredIcon={<Plus size={20} strokeWidth={2} />}
      headerType="horizontalLeftAligned"
      divider
      title="Nova meta no plano"
      subtitle={`${freeWeight}% de peso livre por meta encerrada`}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            disabled={!canConfirm}
            onClick={() => onConfirm({ title: title.trim(), weightPercent: weightNumber, unit })}
          >
            Criar meta
          </Button>
        </>
      }
    >
      <div className={styles.modalFields}>
        <Input
          label="Descrição da meta"
          required
          value={title}
          placeholder="O que precisa ser alcançado"
          onChange={(e) => setTitle(e.target.value)}
        />

        <Input
          label="Peso"
          required
          type="number"
          min={0}
          suffix="%"
          hint={`Soma do plano ficará em ${newTotal}%. Passar de 100 é esperado quando há meta encerrada.`}
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
        />

        <Select
          id="create-goal-unit"
          label="Unidade de medida"
          value={unit}
          options={UNIT_OPTIONS}
          onChange={setUnit}
        />

        <p className={styles.modalWarning}>
          Criar uma meta neste plano torna o encerramento definitivo: as metas encerradas não
          poderão mais ser reativadas.
        </p>
      </div>
    </Modal>
  );
}
