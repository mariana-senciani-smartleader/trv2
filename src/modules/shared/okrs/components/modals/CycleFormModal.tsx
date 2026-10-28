import { useId, useMemo, useState } from 'react';
import { Button, DateRangePicker, Icon, Input, Modal, type DateRange } from '@smartleader/ui';
import { useMetas } from '../../../../../hooks/useMetas';
import SiaTextarea from '../SiaTextarea';
import type { Cycle } from '../../types';
import {
  CYCLE_DURATIONS,
  cycleRangeFromDuration,
  getAdjustmentDeadline,
  getCycleStartMonthWindow,
  validateCycleDates,
  type CycleValidationMode,
} from '../../logic/cycles';
import { formatDateBR } from '../../logic/format';
import formStyles from '../../styles/forms.module.css';
import krStyles from '../../styles/kr.module.css';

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
  const periodId = useId();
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
  /* Janela em que o ciclo novo pode COMEÇAR · a mesma conta da regra 5.3 de
     `validateCycleDates`, lida de `logic/cycles` em vez de refeita aqui. Vira
     `startRange`, então o que o Salvar recusaria já nasce desabilitado no seletor.

     Corrige de passagem uma divergência: o campo antigo travava tudo antes de
     `refEnd + 1 dia`, mas a regra aceita ANTECIPAR o início em até
     `CYCLE_TRANSITION_DAYS`. O seletor era mais restrito que o sistema, e o usuário
     não tinha como descobrir que a antecipação existia.

     Editando não há janela · o ciclo já ocupa o lugar dele. */
  const startWindow = useMemo(() => {
    if (mode === 'edit' || !referenceCycle) return undefined;
    return getCycleStartMonthWindow(referenceCycle.endDate);
  }, [mode, referenceCycle]);
  /* Hint do período · além de onde o anterior termina, diz a data em que o novo pode
     começar e o que acontece no primeiro mês dele. A janela de ajuste é automática
     (regra de negócio), então o usuário cadastra o trimestre em meses redondos e não
     precisa mais esticar o ciclo pra 4 meses na mão pra ganhar a sobreposição. */
  const periodHint = useMemo(() => {
    if (mode === 'edit' || !referenceCycle || !startWindow) {
      return 'O ciclo cobre meses inteiros · escolha o mês de início e o de fim.';
    }
    const adjustmentEnd = getAdjustmentDeadline(
      (period.start ?? startWindow.to).toISOString(),
    );
    return (
      `O ciclo cobre meses inteiros, na duração que sua empresa usa · escolha o mês de ` +
      `início e o de fim. O anterior (${referenceCycle.name}) termina em ` +
      `${formatDateBR(referenceCycle.endDate)}, e o novo pode começar entre ` +
      `${formatDateBR(startWindow.from.toISOString())} e ` +
      `${formatDateBR(startWindow.to.toISOString())} · os meses fora dessa janela aparecem ` +
      `em cinza. O primeiro mês do novo é a janela de ajuste do ${referenceCycle.name}, ` +
      `que segue ajustável até ${formatDateBR(adjustmentEnd.toISOString())}.`
    );
  }, [mode, referenceCycle, period.start, startWindow]);
  /* Atalhos de duração · a dica do campo já promete "na duração que sua empresa
     usa", e a lista de durações já existia escrita por extenso nos comentários da
     regra. Aqui ela vira o caminho curto: um clique monta o trimestre inteiro em
     vez de dois cliques achando abril e junho na grade.

     Ancoram no sucessor CONTÍGUO (o dia seguinte ao fim do anterior), que é onde o
     ciclo novo cai por padrão. Quem quer ANTECIPAR o início escolhe os meses na
     mão · é o caso raro, e deixar o atalho segui-lo faria a lista mudar de
     significado a cada clique na grade. Editando, a âncora é o início que o ciclo
     já tem, então o atalho troca a duração sem mover a largada. */
  const durationPresets = useMemo(() => {
    const inicio = startWindow?.to ?? period.start ?? new Date();
    return CYCLE_DURATIONS.map(({ label, months }) => ({
      label,
      getRange: () => cycleRangeFromDuration(inicio, months),
    }));
  }, [startWindow, period.start]);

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
      {/* UM campo de período com granularidade de mês, não dois de data · o ciclo
          cobre meses inteiros, e o componente devolve as bordas (dia 1 no início,
          último dia no fim), então a regra de meses redondos é estrutural: não há
          como escolher 7 a 23.

          O `startRange` carrega a janela de criação, e o `minDate` no piso dela
          impede que a inversão das pontas (clicar o fim antes do início) produza um
          início fora da janela. Os meses que sobram aparecem em cinza, não somem ·
          ver o bloqueio é o que explica por que o novo começa onde começa.

          A ordem das pontas o componente garante sozinho, então o `minMonth` cruzado
          que os dois campos antigos trocavam entre si deixou de existir. */}
      <DateRangePicker
        id={periodId}
        label="Período"
        required
        granularity="month"
        value={period}
        minDate={startWindow?.from}
        startRange={startWindow}
        presets={durationPresets}
        onChange={next => {
          setPeriod(next);
          setError(null);
        }}
      />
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
      maxWidth={760}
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
