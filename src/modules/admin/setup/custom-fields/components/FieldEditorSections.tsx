import { Button, CharCounter, Icon, Input, SectionLabel, Select, Textarea, Toggle, Tooltip } from '@smartleader/ui';
import { accessFlags, accessLevel, isAccessLevel, type AccessRole } from '../../../../shared/custom-fields/access';
import { ACCESS_LEVEL_OPTIONS, ACCESS_ROLES, FILTER_COLUMN } from '../data/flags';
import { FIELD_TYPES, YES_NO_OPTIONS } from '../../../../shared/custom-fields/seed';
import { isYesNoOptions, type FieldDraft } from '../rules/customFields';
import { FieldPreview } from './FieldPreview';
import type { FieldEditor } from '../hooks/useFieldEditor';
import styles from './FieldEditorSections.module.css';

/** Teto da descrição de ajuda · o mesmo que o campo já gravava. */
const DESCRIPTION_MAX = 500;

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

interface FieldEditorSectionsProps {
  editor: FieldEditor;
  /** Id do `<form>` · o botão de salvar do rodapé (fora do form) aponta pra ele. */
  formId: string;
}

/**
 * Seções do editor de campo · Campo, Opções de resposta (só na lista),
 * Preenchimento e Permissões. A prévia (`PreviewSection`) fica ao lado, no modal.
 */
export function FieldEditorSections({ editor, formId }: FieldEditorSectionsProps) {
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
          {isYesNoOptions(draft.options) ? (
            <Tooltip
              text="Sim e Não se excluem mutuamente"
              supportingText='A opção "Permitir mais de uma resposta" não pode ser habilitada.'
            >
              <Toggle
                size="sm"
                checked={false}
                disabled
                label="Permitir mais de uma resposta"
                supportingText="Ligado, o colaborador marca quantas opções quiser. Desligado, escolhe uma só."
              />
            </Tooltip>
          ) : (
            <Toggle
              size="sm"
              checked={draft.multiple}
              onChange={(multiple) => update({ multiple })}
              label="Permitir mais de uma resposta"
              supportingText="Ligado, o colaborador marca quantas opções quiser. Desligado, escolhe uma só."
            />
          )}
        </section>
      )}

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
