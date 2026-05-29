import type {
  ItemConfig,
  PersonalFieldId,
  PersonalFieldsItemConfig,
} from '../../../../shared/onboarding/types';
import { PERSONAL_FIELD_IDS, PERSONAL_FIELD_LABELS } from '../../data';
import editorStyles from '../ItemEditorModal.module.css';
import styles from './PersonalFieldsConfigEditor.module.css';

interface PersonalFieldsConfigEditorProps {
  config: ItemConfig | undefined;
  onChange: (config: ItemConfig) => void;
}

/* Type guard · estreita sem `as` (invariante 6). */
function isPersonalFieldsConfig(
  config: ItemConfig | undefined,
): config is PersonalFieldsItemConfig {
  return !!config && config.kind === 'personal-fields';
}

/* Default usado quando o item oficial vier sem config seedada · todos os
   11 campos ligados, na ordem canônica de PERSONAL_FIELD_IDS. */
const EMPTY: PersonalFieldsItemConfig = {
  kind: 'personal-fields',
  fields: PERSONAL_FIELD_IDS.map((id) => ({ id, enabled: true })),
  instruction: '',
};

export function PersonalFieldsConfigEditor({
  config,
  onChange,
}: PersonalFieldsConfigEditorProps) {
  const current = isPersonalFieldsConfig(config) ? config : EMPTY;

  /* Reconcilia config persistida com a lista canônica · adiciona campos
     que não existiam ainda (ligados por default) e descarta ids inválidos.
     Isso protege contra mudança futura em PERSONAL_FIELD_IDS. */
  const enabledMap = new Map<PersonalFieldId, boolean>();
  current.fields.forEach((f) => {
    enabledMap.set(f.id, f.enabled);
  });
  const fields = PERSONAL_FIELD_IDS.map((id) => ({
    id,
    enabled: enabledMap.get(id) ?? true,
  }));

  const enabledCount = fields.filter((f) => f.enabled).length;

  function update(patch: Partial<PersonalFieldsItemConfig>) {
    onChange({ ...current, fields, ...patch });
  }

  function toggleField(id: PersonalFieldId) {
    const target = fields.find((f) => f.id === id);
    if (!target) return;
    /* Pelo menos 1 campo ligado · evita config vazia. */
    if (target.enabled && enabledCount === 1) return;
    update({
      fields: fields.map((f) =>
        f.id === id ? { ...f, enabled: !f.enabled } : f,
      ),
    });
  }

  return (
    <div className={styles.editor}>
      <label className={editorStyles.row}>
        <span className={editorStyles.label}>Instrução (opcional)</span>
        <textarea
          className={editorStyles.textarea}
          rows={3}
          value={current.instruction ?? ''}
          placeholder="Ex Conta um pouco sobre você pra o time te conhecer."
          onChange={(e) => update({ instruction: e.target.value })}
        />
        <span className={editorStyles.hint}>
          Aparece pro colaborador no topo do formulário.
        </span>
      </label>

      <div className={editorStyles.row}>
        <span className={editorStyles.label}>
          Campos do formulário
          <span className={editorStyles.counter}>
            {enabledCount} de {fields.length}
          </span>
        </span>
        <div className={styles.fieldChips}>
          {fields.map((f) => (
            <label key={f.id} className={styles.chip}>
              <input
                type="checkbox"
                checked={f.enabled}
                onChange={() => toggleField(f.id)}
              />
              {PERSONAL_FIELD_LABELS[f.id]}
            </label>
          ))}
        </div>
        <span className={editorStyles.hint}>
          Clique pra ligar / desligar · pelo menos 1 deve ficar ligado.
        </span>
      </div>
    </div>
  );
}
