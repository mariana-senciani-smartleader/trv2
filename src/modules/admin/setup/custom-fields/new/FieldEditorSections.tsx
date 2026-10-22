import { Button, Icon, Input, SectionLabel, Select, Toggle } from '@smartleader/ui';
import { FLAG_COLUMNS } from '../data/flags';
import { NEW_FIELD_TYPES, YES_NO_OPTIONS } from '../data/seed';
import type { FieldDraft } from '../rules/customFields';
import type { CustomFieldFlag } from '../types';
import { FieldPreview } from './FieldPreview';
import type { FieldEditor } from './useFieldEditor';
import styles from './FieldEditorSections.module.css';

const TYPE_OPTIONS = NEW_FIELD_TYPES.map((type) => ({ value: type.id, label: type.label }));

/* Rótulo do editor sem o "?" da coluna da tabela · aqui a chave é uma linha
   com texto de apoio, não um cabeçalho. */
const FLAG_LABELS: Record<CustomFieldFlag, string> = {
  blockedLeader: 'Bloquear edição pelo líder',
  blockedCollaborator: 'Bloquear edição pelo colaborador',
  visibleLeader: 'Visível para o líder',
  visibleCollaborator: 'Visível para o colaborador',
  availableInFilter: 'Disponível no Filtro Smart',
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

interface FieldEditorSectionsProps {
  editor: FieldEditor;
  /** Id do `<form>` · o botão de salvar do rodapé (fora do form) aponta pra ele. */
  formId: string;
  /** Dw mostra a prévia no fim do formulário; Md mostra numa coluna ao lado. */
  withPreview: boolean;
}

/**
 * Seções do editor de campo · Campo, Opções de resposta (só na lista),
 * Preenchimento, Permissões e, no painel lateral, a Prévia no perfil.
 */
export function FieldEditorSections({ editor, formId, withPreview }: FieldEditorSectionsProps) {
  const { draft, errors, update, setOption, removeOption, changeType, submit } = editor;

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
        <Input
          id="custom-field-editor-description"
          label="Descrição de ajuda"
          placeholder="Ex.: Indique se você está disponível para viagens a trabalho."
          hint="Aparece abaixo do campo no perfil, orientando o preenchimento."
          value={draft.description}
          onChange={(event) => update({ description: event.target.value })}
          maxLength={200}
        />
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

      {draft.type === 'options' && (
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <SectionLabel title="Opções de resposta" />
            <p className={styles.sectionHint}>Na ordem em que aparecem no perfil. São necessárias pelo menos duas.</p>
          </div>
          <div className={styles.optionsBlock}>
          <ol className={styles.options}>
            {draft.options.map((option, index) => (
              <li key={index} className={styles.option}>
                <span className={styles.optionIndex}>{index + 1}</span>
                <div className={styles.optionInput}>
                  <Input
                    id={`custom-field-editor-option-${index}`}
                    aria-label={`Opção ${index + 1}`}
                    size="sm"
                    placeholder={`Opção ${index + 1}`}
                    value={option}
                    onChange={(event) => setOption(index, event.target.value)}
                    maxLength={100}
                  />
                </div>
                <Button
                  variant="tertiary"
                  size="sm"
                  iconOnly
                  aria-label={`Remover a opção ${index + 1}`}
                  disabled={draft.options.length <= 2}
                  onClick={() => removeOption(index)}
                >
                  <Icon name="trash-01" size={16} />
                </Button>
              </li>
            ))}
          </ol>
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
          <Toggle
            size="sm"
            checked={draft.multiple}
            onChange={(multiple) => update({ multiple })}
            label="Permitir mais de uma resposta"
            supportingText="Ligado, o colaborador marca quantas opções quiser. Desligado, escolhe uma só."
          />
        </section>
      )}

      <section className={styles.section}>
        <SectionLabel title="Preenchimento" />
        <Toggle
          size="sm"
          checked={draft.required}
          onChange={(required) => update({ required })}
          label="Campo obrigatório"
          supportingText="O perfil só é salvo com o campo respondido. Quem ainda não respondeu aparece como Não informado."
        />
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <SectionLabel title="Permissões" />
          <p className={styles.sectionHint}>O administrador vê e edita todos os campos.</p>
        </div>
        <div className={styles.toggleList}>
        {FLAG_COLUMNS.map(({ flag, help }) => (
          <Toggle
            key={flag}
            size="sm"
            checked={draft.flags[flag]}
            onChange={(checked) => update({ flags: { ...draft.flags, [flag]: checked } })}
            label={FLAG_LABELS[flag]}
            supportingText={help}
          />
        ))}
        </div>
      </section>

      {withPreview && <PreviewSection draft={draft} />}
    </form>
  );
}
