import { useMemo, useState } from 'react';
import { AlertTriangle, CalendarPlus, RotateCcw, Search } from 'lucide-react';
import { Alert, Button, DatePicker, Input, Modal } from '@smartleader/ui';

import { EMPLOYEES } from '../../data/employees';
import { dateToIso, isoToDate } from '../../rules/format';
import { transferError } from '../../rules/tracking';
import type { Employee, ExtraPeriod, MassEvaluation } from '../../types';
import styles from '../../styles/tracking.module.css';
import { PersonCell } from '../participants/PersonCell';

interface ExtraPeriodModalProps {
  evaluator: Employee;
  current: ExtraPeriod | undefined;
  onClose: () => void;
  onSave: (period: ExtraPeriod | null) => void;
}

/* "Período extra para avaliação" (`BulkEvaluationExtraPeriodModal`) · os dois
   campos são obrigatórios; a produção não valida a ordem das datas no front,
   aqui valida. */
export function ExtraPeriodModal({ evaluator, current, onClose, onSave }: ExtraPeriodModalProps) {
  const [start, setStart] = useState<string | null>(current?.startDate ?? null);
  const [end, setEnd] = useState<string | null>(current?.endDate ?? null);
  const [tried, setTried] = useState(false);

  const orderError = start && end && end < start ? 'Data deve ser posterior à data de início' : undefined;

  const save = () => {
    setTried(true);
    if (!start || !end || orderError) return;
    onSave({ startDate: start, endDate: end });
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      maxWidth={560}
      featuredIcon={<CalendarPlus size={20} />}
      title="Período extra para avaliação"
      subtitle={`Avaliador: ${evaluator.name}`}
      actionsType="horizontalRight"
      actions={
        <>
          {current ? (
            <Button variant="destructive-secondary" onClick={() => onSave(null)}>
              Remover período extra
            </Button>
          ) : (
            <Button variant="secondary" onClick={onClose}>
              Fechar
            </Button>
          )}
          <Button variant="primary" onClick={save}>
            {current ? 'Alterar período' : 'Adicionar período'}
          </Button>
        </>
      }
    >
      <div className={styles.modalGrid}>
        <DatePicker
          id="extra-start"
          label="Data de Início"
          required
          value={isoToDate(start)}
          error={tried && !start ? 'Campo obrigatório' : undefined}
          onChange={(d) => setStart(dateToIso(d))}
        />
        <DatePicker
          id="extra-end"
          label="Data de Término"
          required
          value={isoToDate(end)}
          error={tried && !end ? 'Campo obrigatório' : orderError}
          onChange={(d) => setEnd(dateToIso(d))}
        />
      </div>
    </Modal>
  );
}

interface RestartModalProps {
  evaluator: Employee;
  /** Sem avaliado = "Reiniciar Avaliações" de todo o avaliador. */
  evaluated: Employee | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function RestartModal({ evaluator, evaluated, onClose, onConfirm }: RestartModalProps) {
  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      maxWidth={480}
      featuredIcon={<RotateCcw size={20} />}
      featuredIconVariant="warning"
      title="Confirmar Ação?"
      subtitle="A Avaliação será reiniciada, e o progresso atual não poderá ser recuperado."
      actionsType="horizontalFill"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={onConfirm}>
            Confirmar
          </Button>
        </>
      }
    >
      <div className={styles.modalStack}>
        <Alert
          color="warning"
          title="Importante"
          description="No momento do início desta avaliação, os formulários serão exibidos conforme sua disposição atual."
        />
        <span className={styles.modalLine}>
          Avaliador: <strong>{evaluator.name}</strong>
        </span>
        {evaluated && (
          <span className={styles.modalLine}>
            Avaliado: <strong>{evaluated.name}</strong>
          </span>
        )}
      </div>
    </Modal>
  );
}

interface TransferModalProps {
  evaluation: MassEvaluation;
  evaluator: Employee;
  evaluated: Employee;
  onClose: () => void;
  onTransfer: (newEvaluator: Employee) => void;
}

const TRANSFER_MESSAGE = {
  'same-as-evaluated': 'O avaliador e o avaliado não podem ser o mesmo colaborador.',
  'same-as-evaluator': 'O avaliador e o novo avaliador não podem ser o mesmo colaborador.',
} as const;

export function TransferModal({ evaluation, evaluator, evaluated, onClose, onTransfer }: TransferModalProps) {
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<Employee | null>(null);

  const results = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('pt-BR');
    return EMPLOYEES.filter((e) => !term || e.name.toLocaleLowerCase('pt-BR').includes(term)).slice(0, 5);
  }, [query]);

  const error = picked ? transferError(evaluation, evaluator.id, evaluated.id, picked.id) : null;
  const message =
    error === 'already-evaluating'
      ? `O colaborador ${picked?.name} já está avaliando o colaborador ${evaluated.name}`
      : error
        ? TRANSFER_MESSAGE[error]
        : undefined;

  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      maxWidth={640}
      maxHeight="viewport"
      divider
      title="Transferir avaliação"
      actionsType="horizontalRight"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Fechar
          </Button>
          <Button variant="primary" disabled={!picked || error !== null} onClick={() => picked && onTransfer(picked)}>
            Transferir
          </Button>
        </>
      }
    >
      <div className={styles.modalStack}>
        <div className={styles.modalGrid}>
          <div className={styles.modalPerson}>
            <span className={styles.modalLabel}>Avaliador</span>
            <PersonCell employee={evaluator} />
          </div>
          <div className={styles.modalPerson}>
            <span className={styles.modalLabel}>Avaliado</span>
            <PersonCell employee={evaluated} />
          </div>
        </div>
        <span className={styles.modalLabel}>{picked ? 'Novo avaliador' : 'Selecione um novo avaliador'}</span>
        {picked && <PersonCell employee={picked} />}
        {message && (
          <div className={styles.inlineError}>
            <AlertTriangle size={16} />
            {message}
          </div>
        )}
        <Input
          size="sm"
          placeholder="Pesquisar por colaborador"
          iconLeading={<Search size={16} />}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <ul className={styles.pickList}>
          {results.map((e) => (
            <li key={e.id}>
              <button
                type="button"
                className={`${styles.pickRow} ${picked?.id === e.id ? styles.pickRowActive : ''}`.trim()}
                onClick={() => setPicked(e)}
              >
                <PersonCell employee={e} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Modal>
  );
}
