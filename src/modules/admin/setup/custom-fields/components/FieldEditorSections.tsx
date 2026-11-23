import { useMemo, useRef, type CSSProperties } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragStartEvent,
  type ScreenReaderInstructions,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
/* `grip-vertical` (os dois kebabs paralelos, a marca de arrastar) ainda não tem
   nome no `Icon` do DS · registrado em `.sml-ui-pending/2026-10-25-icon-nomes-faltando.md`. */
import { GripVertical } from 'lucide-react';
import { Button, CharCounter, Icon, Input, SectionLabel, Select, Textarea, Toggle } from '@smartleader/ui';
import { accessFlags, accessLevel, isAccessLevel, type AccessRole } from '../../../../shared/custom-fields/access';
import { ACCESS_LEVEL_OPTIONS, ACCESS_ROLES, FILTER_COLUMN } from '../data/flags';
import { FIELD_TYPES, YES_NO_OPTIONS } from '../../../../shared/custom-fields/seed';
import { isYesNoOptions, type FieldDraft } from '../rules/customFields';
import { FieldPreview } from './FieldPreview';
import type { FieldEditor } from '../hooks/useFieldEditor';
import styles from './FieldEditorSections.module.css';

/** Teto da descrição de ajuda · o mesmo que o campo já gravava. */
const DESCRIPTION_MAX = 500;

/* Lido uma vez, quando a alça recebe o foco. */
const SCREEN_READER_INSTRUCTIONS: ScreenReaderInstructions = {
  draggable:
    'Para mudar a ordem das opções, pressione espaço com a alça em foco. Depois use as setas para cima e para baixo para escolher a posição, espaço para soltar e Esc para cancelar sem mudar nada.',
};

const TYPE_OPTIONS = FIELD_TYPES.map((type) => ({ value: type.id, label: type.label }));

/* Apoio de cada seletor · os três níveis se explicam pelo nome, então o texto
   diz só onde o acesso vale. */
const ACCESS_HINTS: Record<AccessRole, string> = {
  leader: 'Acesso do líder ao campo no perfil dos liderados.',
  collaborator: 'Acesso do colaborador ao campo no próprio perfil.',
};

/** Prévia do perfil com o mesmo cabeçalho de seção do editor. */
export function PreviewSection({ draft }: { draft: FieldDraft }) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <SectionLabel title="Prévia no perfil" />
        <p className={styles.sectionHint}>Como o colaborador vê o campo. Nada marcado aqui é salvo.</p>
      </div>
      <div className={styles.preview}>
        <FieldPreview draft={draft} />
      </div>
    </section>
  );
}

interface SortableOptionProps {
  id: string;
  index: number;
  value: string;
  /** A lista não desce de duas opções · abaixo disso a lixeira fica desligada. */
  removable: boolean;
  /** Guarda a linha pelo id · a seção centraliza a linha pega antes de mover. */
  registerRow: (id: string, node: HTMLLIElement | null) => void;
  onChange: (value: string) => void;
  onRemove: () => void;
}

/** Uma linha da lista de opções, arrastável pela alça. */
function SortableOption({ id, index, value, removable, registerRow, onChange, onRemove }: SortableOptionProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.55 : undefined,
    zIndex: isDragging ? 1 : undefined,
    position: 'relative',
  };
  const position = index + 1;

  return (
    <li
      ref={(node) => {
        setNodeRef(node);
        registerRow(id, node);
      }}
      className={styles.option}
      style={style}
    >
      {/* Botão nosso, não do DS · a alça precisa de `cursor: grab` e de receber
          os listeners do dnd-kit, e o DS ainda não tem lista reordenável. */}
      <button
        type="button"
        className={styles.dragHandle}
        aria-label={`Reordenar a opção ${position}`}
        {...attributes}
        {...listeners}
      >
        <GripVertical size={16} aria-hidden="true" />
      </button>
      <span className={styles.optionIndex}>{position}</span>
      <div className={styles.optionInput}>
        <Input
          id={`custom-field-editor-option-${id}`}
          aria-label={`Opção ${position}`}
          size="sm"
          placeholder={`Opção ${position}`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          maxLength={100}
        />
      </div>
      <Button
        variant="tertiary"
        size="sm"
        iconOnly
        aria-label={`Remover a opção ${position}`}
        disabled={!removable}
        onClick={onRemove}
      >
        <Icon name="trash-01" size={16} />
      </Button>
    </li>
  );
}

/**
 * Lista de opções do campo · a ordem aqui é a ordem no perfil, então ela se
 * reordena arrastando (ou pelo teclado, com a alça focada).
 */
function OptionsSection({ editor, onReorderingChange }: { editor: FieldEditor; onReorderingChange: (reordering: boolean) => void }) {
  const { draft, errors, optionIds, update, setOption, removeOption, moveOption } = editor;

  /* O dnd-kit, quando a posição de destino cai fora da faixa central do
     contêiner que rola, usa a seta pra rolar e não move nada naquele toque.
     No modal, que é um formulário comprido, a lista quase sempre está perto da
     dobra · então a linha pega vai pro meio antes da primeira seta. */
  const rows = useRef(new Map<string, HTMLLIElement | null>());
  const registerRow = (id: string, node: HTMLLIElement | null) => {
    if (node === null) rows.current.delete(id);
    else rows.current.set(id, node);
  };

  function handleDragStart({ active }: DragStartEvent) {
    onReorderingChange(true);
    rows.current.get(String(active.id))?.scrollIntoView({ block: 'center' });
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    /* `scrollBehavior: 'auto'` e não o 'smooth' de fábrica: dentro do modal, que
       rola, a seta que leva a opção para uma linha fora da área visível dispara
       uma rolagem animada, e o dnd-kit remede as posições no meio da animação ·
       a tecla acaba não movendo nada. Com a rolagem instantânea a medição
       acontece já no lugar certo. */
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      scrollBehavior: 'auto',
    }),
  );

  /* Sem isto o leitor de tela recebe o texto de fábrica do dnd-kit, em inglês e
     lendo o id da linha ("Draggable item option-1 was moved over option-2"). */
  const announcements = useMemo<Announcements>(() => {
    const total = optionIds.length;
    const position = (id: UniqueIdentifier) => optionIds.indexOf(String(id)) + 1;
    const named = (id: UniqueIdentifier) => {
      const text = draft.options[optionIds.indexOf(String(id))]?.trim();
      return text === undefined || text === '' ? `Opção ${position(id)}` : `Opção ${position(id)}, ${text}`;
    };
    return {
      onDragStart: ({ active }) =>
        `${named(active.id)} pega. Use as setas para mover e espaço para soltar.`,
      onDragOver: ({ over }) => (over ? `Na posição ${position(over.id)} de ${total}.` : undefined),
      onDragEnd: ({ active, over }) =>
        over
          ? `${named(active.id)} solta na posição ${position(over.id)} de ${total}.`
          : `${named(active.id)} solta na posição de origem.`,
      onDragCancel: ({ active }) =>
        `Reordenação cancelada. ${named(active.id)} voltou para a posição de origem.`,
    };
  }, [draft.options, optionIds]);

  function handleDragEnd({ active, over }: DragEndEvent) {
    onReorderingChange(false);
    if (!over || active.id === over.id) return;
    const from = optionIds.indexOf(String(active.id));
    const to = optionIds.indexOf(String(over.id));
    if (from === -1 || to === -1) return;
    moveOption(from, to);
  }

  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <SectionLabel title="Opções de resposta" />
        <p className={styles.sectionHint}>
          Aparecem no perfil nesta ordem · arraste pela alça pra mudar. São necessárias pelo menos duas.
        </p>
      </div>
      <div className={styles.optionsBlock}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis, restrictToParentElement]}
          accessibility={{ announcements, screenReaderInstructions: SCREEN_READER_INSTRUCTIONS }}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => onReorderingChange(false)}
        >
          <SortableContext items={optionIds} strategy={verticalListSortingStrategy}>
            <ol className={styles.options}>
              {draft.options.map((option, index) => (
                <SortableOption
                  key={optionIds[index]}
                  id={optionIds[index]}
                  index={index}
                  value={option}
                  removable={draft.options.length > 2}
                  registerRow={registerRow}
                  onChange={(value) => setOption(index, value)}
                  onRemove={() => removeOption(index)}
                />
              ))}
            </ol>
          </SortableContext>
        </DndContext>
        {errors.options && (
          <p className={styles.error} role="alert">
            {errors.options}
          </p>
        )}
        <div className={styles.optionActions}>
          <Button
            variant="secondary"
            size="sm"
            iconLeading={<Icon name="plus" size={16} />}
            onClick={() => update({ options: [...draft.options, ''] })}
          >
            Adicionar opção
          </Button>
          <Button variant="link-color" size="sm" onClick={() => update({ options: [...YES_NO_OPTIONS] })}>
            Preencher com Sim e Não
          </Button>
        </div>
      </div>
      {/* O motivo da trava vai no `supportingText` do próprio Toggle, não num
          Tooltip. Travado, ele fica `disabled` e sai da ordem do Tab · o tooltip
          abre no hover e no foco, e ali não há nem um nem outro: quem usa teclado
          ou leitor de tela passava direto e nunca sabia por quê. O texto de
          ajuda normal some junto porque, travado, ele responde à pergunta errada
          ("o que este botão faz?" quando a pergunta é "por que não posso?"). */}
      <Toggle
        size="sm"
        checked={isYesNoOptions(draft.options) ? false : draft.multiple}
        disabled={isYesNoOptions(draft.options)}
        onChange={(multiple) => update({ multiple })}
        label="Permitir mais de uma resposta"
        supportingText={
          isYesNoOptions(draft.options)
            ? 'Indisponível com Sim e Não · as duas respostas se excluem mutuamente.'
            : 'Ligado, o colaborador marca quantas opções quiser. Desligado, escolhe uma só.'
        }
      />
    </section>
  );
}

interface FieldEditorSectionsProps {
  editor: FieldEditor;
  /** Id do `<form>` · o botão de salvar do rodapé (fora do form) aponta pra ele. */
  formId: string;
  /**
   * Avisa que há uma opção pega pelo teclado. O modal usa isso pra soltar o Esc
   * no dnd-kit (cancelar o arrasto) em vez de fechar e perder o preenchido.
   */
  onReorderingChange: (reordering: boolean) => void;
}

/**
 * Seções do editor de campo · Campo, Opções de resposta (só na lista),
 * Preenchimento e Permissões. A prévia (`PreviewSection`) fica ao lado, no modal.
 */
export function FieldEditorSections({ editor, formId, onReorderingChange }: FieldEditorSectionsProps) {
  const { draft, errors, update, changeType, submit } = editor;

  return (
    <form id={formId} className={styles.body} onSubmit={submit} noValidate>
      <section className={styles.section}>
        <SectionLabel title="Campo" />
        <Input
          id="custom-field-editor-name"
          label="Nome do campo"
          required
          placeholder="Ex.: Disponibilidade para viagem"
          value={draft.name}
          onChange={(event) => update({ name: event.target.value })}
          error={errors.name}
          maxLength={255}
        />
        {/* `Textarea` e não `Input`: o teto é de 500 caracteres, e numa linha só
            quem escreve não enxerga o que já escreveu. O contador é o mesmo
            `CharCounter` do DS que a justificativa do OKR usa. */}
        <div className={styles.describedField}>
          <Textarea
            id="custom-field-editor-description"
            label="Descrição de ajuda"
            placeholder="Ex.: Indique se você está disponível para viagens a trabalho."
            hint="Aparece abaixo do campo no perfil, orientando o preenchimento."
            rows={3}
            value={draft.description}
            onChange={(event) => update({ description: event.target.value })}
            maxLength={DESCRIPTION_MAX}
          />
          <CharCounter
            className={styles.counter}
            count={draft.description.length}
            max={DESCRIPTION_MAX}
            aria-live="polite"
          />
        </div>
        <Select
          id="custom-field-editor-type"
          label="Tipo de campo"
          required
          placeholder="Selecione o tipo de campo"
          searchable={false}
          options={TYPE_OPTIONS}
          value={draft.type ?? ''}
          onChange={changeType}
          error={errors.type}
        />
      </section>

      {draft.type === 'options' && <OptionsSection editor={editor} onReorderingChange={onReorderingChange} />}

      <section className={styles.section}>
        <SectionLabel title="Preenchimento" />
        <Toggle
          size="sm"
          checked={draft.required}
          onChange={(required) => update({ required })}
          label="Campo obrigatório"
          supportingText="A edição da seção Campos Personalizados só é salva com o campo respondido. Quem ainda não respondeu aparece como Não informado."
        />
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <SectionLabel title="Permissões" />
          <p className={styles.sectionHint}>O administrador vê e edita todos os campos.</p>
        </div>
        <div className={styles.toggleList}>
          {ACCESS_ROLES.map(({ role, header }) => (
            <Select
              key={role}
              id={`custom-field-editor-access-${role}`}
              label={header}
              hint={ACCESS_HINTS[role]}
              searchable={false}
              options={ACCESS_LEVEL_OPTIONS}
              value={accessLevel(draft.flags, role)}
              onChange={(value) =>
                isAccessLevel(value) && update({ flags: { ...draft.flags, ...accessFlags(role, value) } })
              }
            />
          ))}
          <Toggle
            size="sm"
            checked={draft.flags.availableInFilter}
            onChange={(checked) => update({ flags: { ...draft.flags, availableInFilter: checked } })}
            label={FILTER_COLUMN.header}
            supportingText={FILTER_COLUMN.help}
          />
        </div>
      </section>

    </form>
  );
}
