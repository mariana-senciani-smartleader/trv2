import { useId, useMemo, useState } from 'react';
import { Button, DatePicker, Icon, Input, Modal } from '@smartleader/ui';
import { useMetas } from '../../../../../hooks/useMetas';
import SiaTextarea from '../SiaTextarea';
import type { Cycle } from '../../types';
import {
  getAdjustmentDeadline,
  isLastDayOfMonth,
  validateCycleDates,
  type CycleValidationMode,
} from '../../logic/cycles';
import { formatDateBR } from '../../logic/format';
import formStyles from '../../styles/forms.module.css';
import krStyles from '../../styles/kr.module.css';

/** Período do ciclo · os dois campos de data do formulário. */
interface DateRange {
  start: Date | null;
  end: Date | null;
}

interface CycleFormModalProps {
  open: boolean;
  onClose: () => void;
  /** Disparado após salvar com sucesso · recebe a mensagem do toast de sucesso. */
  onSaved?: (message: string) => void;
  /** Quando setado, salvar CLONA esse ciclo (OKRs/KRs/responsáveis · atingimento zerado). */
  copyFromCycleId?: string;
  /** Quando setado, salvar ATUALIZA esse ciclo no lugar (não cria novo). Mutuamente
   *  exclusivo com copyFromCycleId. */
  editing?: Cycle | null;
}

function CycleFormBody({
  onClose,
  onSaved,
  copyFromCycleId,
  editing,
}: {
  onClose: () => void;
  onSaved?: (message: string) => void;
  copyFromCycleId?: string;
  editing?: Cycle | null;
}) {
  const { cycles, deletedCycleIds, addCycle, copyCycle, updateCycle } = useMetas();
  const startId = useId();
  const endId = useId();
  const [name, setName] = useState(editing?.name ?? '');
  const [period, setPeriod] = useState<DateRange>(
    editing
      ? { start: new Date(editing.startDate), end: new Date(editing.endDate) }
      : { start: null, end: null },
  );
  const [description, setDescription] = useState(editing?.description ?? '');
  const [error, setError] = useState<string | null>(null);
  const [showVersions, setShowVersions] = useState(false);

  const mode: CycleValidationMode = editing ? 'edit' : copyFromCycleId ? 'copy' : 'create';
  const isValid = Boolean(name.trim() && period.start && period.end);
  /* Ciclo de referência para a criação · o de maior endDate entre os não-excluídos
     (mesma regra da janela de transição em validateCycleDates). Serve de âncora
     visual: mostra onde o ciclo anterior termina pra guiar o início do novo. */
  const referenceCycle = useMemo(() => {
    const others = cycles.filter(c => !deletedCycleIds.has(c.id) && c.id !== editing?.id);
    if (others.length === 0) return null;
    return others.reduce((latest, c) =>
      new Date(c.endDate).getTime() > new Date(latest.endDate).getTime() ? c : latest,
    );
  }, [cycles, deletedCycleIds, editing]);
  /* Primeiro dia que o ciclo novo pode ocupar · o dia seguinte ao fim do anterior.
     Vira `minDate` dos dois calendários: o fim do ciclo anterior e tudo antes dele
     ficam desabilitados, e a navegação nem volta pros meses já cobertos. Editando
     não há referência (o ciclo já existe no lugar dele), então fica sem trava. */
  const minStart = useMemo(() => {
    if (mode === 'edit' || !referenceCycle) return undefined;
    const refEnd = new Date(referenceCycle.endDate);
    return new Date(refEnd.getFullYear(), refEnd.getMonth(), refEnd.getDate() + 1);
  }, [mode, referenceCycle]);
  /* Hint do período · além de onde o anterior termina, diz a data em que o novo pode
     começar e o que acontece no primeiro mês dele. A janela de ajuste é automática
     (regra de negócio), então o usuário cadastra o trimestre em meses redondos e não
     precisa mais esticar o ciclo pra 4 meses na mão pra ganhar a sobreposição. */
  const periodHint = useMemo(() => {
    if (mode === 'edit' || !referenceCycle) return 'Selecione data de início e fim.';
    const nextDay = minStart ?? new Date(referenceCycle.endDate);
    const adjustmentEnd = period.start
      ? getAdjustmentDeadline(period.start.toISOString())
      : getAdjustmentDeadline(nextDay.toISOString());
    return (
      `O ciclo cobre meses inteiros, na duração que sua empresa usa · o calendário só ` +
      `oferece o dia 1 no início e o último dia do mês no fim. O ciclo anterior ` +
      `(${referenceCycle.name}) termina em ${formatDateBR(referenceCycle.endDate)} · essa ` +
      `data e tudo antes dela estão bloqueados, e o novo começa em ` +
      `${formatDateBR(nextDay.toISOString())} · o primeiro mês dele é a janela de ajuste do ` +
      `${referenceCycle.name}, que segue ajustável até ${formatDateBR(adjustmentEnd.toISOString())}.`
    );
  }, [mode, referenceCycle, period.start, minStart]);
  /* Histórico de versões · cada edição salva empilha o estado prévio. A versão atual
     (estado vivo) é a quantidade de versões anteriores + 1. */
  const priorVersions = editing?.versions ?? [];
  const currentVersionNumber = priorVersions.length + 1;

  const handleSave = () => {
    if (!name.trim() || !period.start || !period.end) return;
    const base = {
      name: name.trim(),
      description: description.trim() || undefined,
      startDate: period.start.toISOString(),
      endDate: period.end.toISOString(),
    };

    // Regras de coexistência de ciclo (card OKR V2) · valida contra os ciclos
    // existentes (excluindo soft-deleted). No edit, só a consistência de datas.
    const existing = cycles.filter(c => !deletedCycleIds.has(c.id) && c.id !== editing?.id);
    const validationError = validateCycleDates(base, existing, mode);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (editing) {
      updateCycle(editing.id, base);
      onSaved?.('Ciclo atualizado com sucesso.');
    } else if (copyFromCycleId) {
      copyCycle(copyFromCycleId, { ...base, status: 'active' });
      onSaved?.('Ciclo copiado com sucesso.');
    } else {
      addCycle({ ...base, status: 'active' });
      onSaved?.('Ciclo criado com sucesso.');
    }
    onClose();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sl-spacing-lg)' }}>
      {error && (
        <div className={formStyles.formErrorBanner} role="alert">
          {error}
        </div>
      )}
      <Input
        label="Nome"
        required
        iconLeading={<Icon name="type-01" size={16} />}
        value={name}
        onChange={e => {
          setName(e.target.value);
          setError(null);
        }}
      />
      {/* Dois `DatePicker` do DS no lugar de um range picker próprio (25/10/2026).
          O DS não tem seletor de intervalo, e o que o ciclo precisa não é bem um:
          `isDateDisabled` deixa clicável só o dia 1 no início e só o último dia do mês
          no fim, que é a regra de negócio · ela saiu de erro no Salvar e virou clique
          impossível. O `minDate`/`maxDate` cruzado mantém início ≤ fim. */}
      <div className={formStyles.formGrid2}>
        <DatePicker
          id={startId}
          label="Início"
          required
          value={period.start}
          minDate={minStart}
          maxDate={period.end ?? undefined}
          isDateDisabled={date => date.getDate() !== 1}
          onChange={start => {
            setPeriod(prev => ({ ...prev, start }));
            setError(null);
          }}
        />
        <DatePicker
          id={endId}
          label="Fim"
          required
          value={period.end}
          minDate={period.start ?? minStart}
          isDateDisabled={date => !isLastDayOfMonth(date)}
          onChange={end => {
            setPeriod(prev => ({ ...prev, end }));
            setError(null);
          }}
        />
      </div>
      <p className={formStyles.fieldHint}>{periodHint}</p>
      <hr className={krStyles.detailDivider} />
      <div className={formStyles.formField}>
        <label className={formStyles.formLabel} htmlFor="cycle-form-desc">
          Descrição
        </label>
        <SiaTextarea
          id="cycle-form-desc"
          value={description}
          onChange={setDescription}
          context={name}
        />
      </div>
      {editing && (
        <div
          className={`${formStyles.collapsibleSection} ${showVersions ? formStyles.collapsibleOpen : ''}`.trim()}
        >
          <button
            type="button"
            className={formStyles.collapsibleTrigger}
            onClick={() => setShowVersions(v => !v)}
            aria-expanded={showVersions}
          >
            <Icon name="chevron-down"
              size={16}
              strokeWidth={2}
              className={formStyles.collapsibleChevron}
              aria-hidden="true"
            />
            Histórico de versões · versão atual v{currentVersionNumber}
          </button>
          {showVersions &&
            (priorVersions.length === 0 ? (
              <p className={formStyles.formFieldHint} style={{ marginTop: 'var(--sl-spacing-md)' }}>
                Sem edições anteriores · cada edição salva gera uma nova versão para histórico.
              </p>
            ) : (
              <ul className={formStyles.versionList}>
                {[...priorVersions].reverse().map(v => (
                  <li key={v.versionNumber} className={formStyles.versionRow}>
                    <span className={formStyles.versionTitle}>
                      v{v.versionNumber} · {v.name}
                    </span>
                    <span className={formStyles.versionMeta}>
                      {formatDateBR(v.startDate)} a {formatDateBR(v.endDate)} · editado em{' '}
                      {formatDateBR(v.editedAt)} por {v.editedBy}
                    </span>
                  </li>
                ))}
              </ul>
            ))}
        </div>
      )}
      <div className={formStyles.formActionsRight}>
        <Button variant="secondary" size="md" onClick={onClose}>
          Voltar
        </Button>
        <Button variant="primary" size="md" disabled={!isValid} onClick={handleSave}>
          Salvar
        </Button>
      </div>
    </div>
  );
}

export default function CycleFormModal({ open, onClose, onSaved, copyFromCycleId, editing }: CycleFormModalProps) {
  const title = editing ? 'Editar ciclo' : copyFromCycleId ? 'Copiar ciclo' : 'Criar ciclo';
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title={title}
      size="xl"
      className={krStyles.modalLargeV5}
    >
      {open && (
        <CycleFormBody
          key={editing?.id ?? (copyFromCycleId ? `copy-${copyFromCycleId}` : 'new')}
          onClose={onClose}
          onSaved={onSaved}
          copyFromCycleId={copyFromCycleId}
          editing={editing}
        />
      )}
    </Modal>
  );
}
