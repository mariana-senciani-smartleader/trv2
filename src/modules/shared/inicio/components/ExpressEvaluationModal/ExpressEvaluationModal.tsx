import { useState, type ReactNode } from 'react';
import {
  Button,
  DatePicker,
  HelpIcon,
  Icon,
  Input,
  Modal,
  SectionLabel,
  Select,
  SiaTextEditor,
  Toggle,
} from '@smartleader/ui';
import styles from './ExpressEvaluationModal.module.css';

export interface ExpressEvaluationModalProps {
  open: boolean;
  onClose: () => void;
}

/* Relações avaliador → avaliado (Figma · print "Configure a avaliação"). */
interface EvaluationRelations {
  selfEvaluation: boolean;
  managerToLed: boolean;
  ledToManager: boolean;
  coLeaderToCoLed: boolean;
  coLedToCoLeader: boolean;
  peerToPeer: boolean;
}

interface ExpressEvaluationForm {
  name: string;
  description: string;
  relations: EvaluationRelations;
  trigger: string;
  firstDeadline: Date | null;
  releaseDaysBefore: string;
  notifyDaysBefore: string;
  /** Prazo máximo de dias para realização da avaliação (campo novo). */
  completionLimit: string;
  /** Dias antes do encerramento pra notificar o colaborador (campo novo). */
  closingNotification: string;
  repeat: string;
  repeatEvery: string;
  repeatUnit: string;
  endsWhen: string;
  goal: string;
  blockReportView: boolean;
}

/* Estado inicial · modal abre em "default empty" (só os 2 relacionamentos
   ligados por default e o gatilho contínuo pré-selecionado · resto vazio). */
const INITIAL_FORM: ExpressEvaluationForm = {
  name: '',
  description: '',
  relations: {
    selfEvaluation: true,
    managerToLed: true,
    ledToManager: false,
    coLeaderToCoLed: false,
    coLedToCoLeader: false,
    peerToPeer: false,
  },
  trigger: 'continuous',
  firstDeadline: null,
  releaseDaysBefore: '',
  notifyDaysBefore: '',
  completionLimit: '',
  closingNotification: '',
  repeat: '',
  repeatEvery: '',
  repeatUnit: '',
  endsWhen: '',
  goal: '',
  blockReportView: false,
};

const TRIGGER_OPTIONS = [{ value: 'continuous', label: 'Avaliações contínuas' }];

const REPEAT_OPTIONS = [
  { value: 'yes', label: 'Sim' },
  { value: 'no', label: 'Não' },
];

const REPEAT_UNIT_OPTIONS = [
  { value: 'year', label: 'Ano' },
  { value: 'month', label: 'Mês' },
  { value: 'week', label: 'Semana' },
  { value: 'day', label: 'Dia' },
];

const ENDS_WHEN_OPTIONS = [
  { value: 'never', label: 'Nunca' },
  { value: 'on-date', label: 'Em uma data' },
  { value: 'after', label: 'Após N ocorrências' },
];

const RELATION_ROWS: { key: keyof EvaluationRelations; label: string }[] = [
  { key: 'selfEvaluation', label: 'Permitir autoavaliação' },
  { key: 'managerToLed', label: 'Gestor → Liderado' },
  { key: 'ledToManager', label: 'Liderado → Gestor' },
  { key: 'coLeaderToCoLed', label: 'Colíder → Coliderado' },
  { key: 'coLedToCoLeader', label: 'Coliderado → Colíder' },
  { key: 'peerToPeer', label: 'Pares → Pares' },
];

/* Rótulo de campo com ajuda · o ícone é o `HelpIcon` do DS, que já é o "i"
   focável com Tooltip. O que sobra de local aqui é só o `<label htmlFor>`:
   `Input` e `Select` têm `label`, mas nenhum dos dois tem slot de ajuda no
   rótulo (só o `SectionLabel` tem `helpText`, e ele é um `<div>`, não um
   label). Pedido registrado em `.sml-ui-pending/`.

   O `<label>` embrulha SÓ o texto, nunca o ícone: o nome acessível de um label
   vem do conteúdo dele, incluindo o `aria-label` dos descendentes · com o "i"
   dentro, o campo passaria a se chamar "Limite para finalização Ajuda". */
function LabelWithInfo({
  htmlFor,
  label,
  tooltip,
}: {
  htmlFor: string;
  label: string;
  tooltip: string;
}): ReactNode {
  return (
    <span className={styles.fieldLabel}>
      <label htmlFor={htmlFor}>{label}</label>
      <HelpIcon text={tooltip} side="top" arrow size={14} />
    </span>
  );
}

/* Modal "Configure a avaliação" · feature Avaliação expressa automatizada.
   Build visual (estado local · Salvar fecha). Abre pelo CTA da tela inicial
   do admin (AdminInicio). */
export function ExpressEvaluationModal({
  open,
  onClose,
}: ExpressEvaluationModalProps) {
  const [form, setForm] = useState<ExpressEvaluationForm>(INITIAL_FORM);
  const [prevOpen, setPrevOpen] = useState(open);

  /* Reset ao abrir · adjust-state-during-render, sem setState-in-effect
     (invariante #10 · mesmo padrão do NotificacoesModal). */
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setForm(INITIAL_FORM);
  }

  function setField<K extends keyof ExpressEvaluationForm>(
    key: K,
    value: ExpressEvaluationForm[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function setRelation(key: keyof EvaluationRelations, value: boolean) {
    setForm((prev) => ({
      ...prev,
      relations: { ...prev.relations, [key]: value },
    }));
  }

  function handleSave() {
    // Build visual · sem persistência. Loga o estado e fecha.
    console.log('Avaliação expressa automatizada · salvar', form);
    onClose();
  }

  /* As ações vivem no `actions` do Modal, não no fim do formulário · com
     `maxHeight` o DS prende header e rodapé e rola só o corpo, então elas ficam
     sempre visíveis. O `actionsType` default (`horizontalFill`) põe
     `flex: 1 0 0` em cada uma, então as duas dividem a largura sem CSS local. */
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Configure a avaliação"
      maxWidth={720}
      maxHeight="viewport"
      divider
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Salvar
          </Button>
        </>
      }
    >
      <div className={styles.form}>
        {/* Nome da automação */}
        <Input
          id="ee-name"
          label="Nome da automação"
          required
          value={form.name}
          onChange={(e) => setField('name', e.target.value)}
          placeholder="Dê um nome para esta automação"
        />

        {/* Descrição · editor rich-text canônico do repo.

            O rótulo fica local de propósito, e NÃO é um `SectionLabel`: ele
            está no meio dos rótulos de campo, que o `Input` desenha em
            `font-medium`, e o `SectionLabel` é `font-semibold` (é rótulo de
            seção, não de campo). O `SiaTextEditor` não tem prop `label`, então
            o nome acessível dele vem do `aria-label` logo abaixo. */}
        <div className={styles.field}>
          <span className={styles.fieldLabel}>
            Descrição
            <span className={styles.required} aria-hidden="true">
              {' '}
              *
            </span>
          </span>
          <SiaTextEditor
            key={prevOpen ? 'ee-desc-open' : 'ee-desc-closed'}
            defaultValue={form.description}
            format="html"
            onChange={(value) => {
              if (typeof value === 'string') setField('description', value);
            }}
            placeholder="Descreva a avaliação"
            aria-label="Descrição da avaliação"
            hideAssistant
            hideReview
          />
        </div>

        {/* Relações.

            Os títulos de seção são o `SectionLabel` do DS. Ele renderiza um
            `<div>`, então os `role="heading"` + `aria-level` preservam o outline
            de cabeçalho que os `<h3>` davam antes · o componente espalha
            atributos nativos na root, então isso não é override de estilo. */}
        <section className={styles.section}>
          <SectionLabel title="Relações" role="heading" aria-level={3} />
          <div className={styles.relationsList}>
            {RELATION_ROWS.map((row) => (
              <Toggle
                key={row.key}
                label={row.label}
                checked={form.relations[row.key]}
                onChange={(checked) => setRelation(row.key, checked)}
              />
            ))}
          </div>
        </section>

        {/* Gatilho */}
        <Select
          id="ee-trigger"
          label="Gatilho"
          iconLeading={<Icon name="calendar" size={16} />}
          options={TRIGGER_OPTIONS}
          value={form.trigger}
          onChange={(value) => setField('trigger', value)}
          placeholder="Selecione o gatilho"
        />

        {/* Data limite · Liberar avaliação · Notificar · + 2 campos novos */}
        <div className={styles.fieldsGrid}>
          <DatePicker
            id="ee-first-deadline"
            label="Data limite da primeira avaliação"
            value={form.firstDeadline}
            onChange={(date) => setField('firstDeadline', date)}
          />
          <Input
            id="ee-release-days"
            type="number"
            min={0}
            label="Liberar avaliação"
            iconLeading={<Icon name="calendar" size={16} />}
            hint="Dias antes da data"
            value={form.releaseDaysBefore}
            onChange={(e) => setField('releaseDaysBefore', e.target.value)}
            placeholder="24"
          />
          <Input
            id="ee-notify-days"
            type="number"
            min={0}
            label="Notificar"
            iconLeading={<Icon name="calendar" size={16} />}
            hint="Dias antes da data"
            value={form.notifyDaysBefore}
            onChange={(e) => setField('notifyDaysBefore', e.target.value)}
            placeholder="24"
          />
        </div>

        {/* Campos novos · ocupam 100% da largura, divididos 50/50 */}
        <div className={styles.newFieldsRow}>
          <div className={styles.field}>
            <LabelWithInfo
              htmlFor="ee-completion-limit"
              label="Limite para finalização"
              tooltip="Prazo máximo de dias para realização da avaliação"
            />
            <Input
              id="ee-completion-limit"
              type="number"
              min={0}
              iconLeading={<Icon name="calendar" size={16} />}
              hint="Dias"
              value={form.completionLimit}
              onChange={(e) => setField('completionLimit', e.target.value)}
              placeholder="0"
            />
          </div>

          <div className={styles.field}>
            <LabelWithInfo
              htmlFor="ee-closing-notification"
              label="Notificação de encerramento"
              tooltip="Quantos dias antes do encerramento o colaborador recebe a notificação de que a avaliação será encerrada"
            />
            <Input
              id="ee-closing-notification"
              type="number"
              min={0}
              iconLeading={<Icon name="calendar" size={16} />}
              hint="Dias antes do encerramento"
              value={form.closingNotification}
              onChange={(e) => setField('closingNotification', e.target.value)}
              placeholder="0"
            />
          </div>
        </div>

        {/* Repetir · Realizar a cada */}
        <div className={styles.rowTwo}>
          <Select
            id="ee-repeat"
            label="Repetir"
            options={REPEAT_OPTIONS}
            value={form.repeat}
            onChange={(value) => setField('repeat', value)}
            placeholder="Selecione"
          />
          <div className={styles.field}>
            {/* Um rótulo visível pra dois controles · o `<label htmlFor>` só
                nomeia um, então a unidade se nomeia pelo `ariaLabel` do Select. */}
            <label className={styles.fieldLabel} htmlFor="ee-repeat-every">
              Realizar a cada
            </label>
            <div className={styles.repeatEvery}>
              <Input
                id="ee-repeat-every"
                type="number"
                min={1}
                iconLeading={<Icon name="calendar" size={16} />}
                value={form.repeatEvery}
                onChange={(e) => setField('repeatEvery', e.target.value)}
                placeholder="1"
              />
              <Select
                id="ee-repeat-unit"
                ariaLabel="Realizar a cada, unidade"
                options={REPEAT_UNIT_OPTIONS}
                value={form.repeatUnit}
                onChange={(value) => setField('repeatUnit', value)}
                placeholder="Ano"
              />
            </div>
          </div>
        </div>

        {/* Quando termina */}
        <div className={styles.rowTwo}>
          <Select
            id="ee-ends-when"
            label="Quando termina"
            options={ENDS_WHEN_OPTIONS}
            value={form.endsWhen}
            onChange={(value) => setField('endsWhen', value)}
            placeholder="Selecione"
          />
        </div>

        {/* Meta da avaliação */}
        <div className={styles.metaField}>
          <Input
            id="ee-goal"
            label="Meta da avaliação"
            type="number"
            min={0}
            max={100}
            suffix="%"
            value={form.goal}
            onChange={(e) => setField('goal', e.target.value)}
            placeholder="Ex: 70"
          />
        </div>

        {/* Visualização do relatório */}
        <section className={styles.section}>
          <SectionLabel title="Visualização do relatório" role="heading" aria-level={3} />
          <Toggle
            label="Bloquear visualização do relatório"
            supportingText="Quando ativo, apenas o administrador acessa os resultados. O colaborador e o líder não conseguem visualizar nem habilitar o relatório individual."
            checked={form.blockReportView}
            onChange={(checked) => setField('blockReportView', checked)}
          />
        </section>

        {/* Segmentação · empty (só o trigger, sem chips) */}
        <section className={styles.section}>
          <SectionLabel title="Segmentação" role="heading" aria-level={3} />
          <div className={styles.filterRow}>
            <Button
              variant="secondary"
              iconLeading={<Icon name="filter-lines" size={16} />}
            >
              Segmentar
            </Button>
          </div>
        </section>

        {/* Competências · empty */}
        <section className={styles.section}>
          <SectionLabel title="Competências" role="heading" aria-level={3} />
          <div className={styles.filterRow}>
            <Button variant="secondary">Competências</Button>
          </div>
        </section>

        {/* Classificação final · empty */}
        <section className={styles.section}>
          <SectionLabel title="Classificação final" role="heading" aria-level={3} />
          <div className={styles.filterRow}>
            <Button variant="secondary">Classificação final</Button>
          </div>
        </section>
      </div>
    </Modal>
  );
}
