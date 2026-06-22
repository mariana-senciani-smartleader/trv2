import { useId, useState } from 'react';
import { MultiselectField } from '@smartleader/ui';
import { FieldLabel } from '../../NovaVaga/fields/FieldLabel';
import type { AplicacaoConfig, FieldRequirement } from '../../../data/aplicacao-fields';
import styles from './preview-sections.module.css';

export interface HabilidadesPreviewProps {
  config: AplicacaoConfig;
}

const isReq = (r: FieldRequirement) => r === 'required';

export function HabilidadesPreview({ config }: HabilidadesPreviewProps) {
  const [tags, setTags] = useState<string[]>([]);
  const inputId = useId();

  return (
    <div className={styles.stack}>
      <div className={styles.field}>
        <FieldLabel htmlFor={inputId} required={isReq(config.habilidades)}>
          Habilidades
        </FieldLabel>
        {/* Phase K · trocamos o TagInput local pelo MultiselectField do
           sml-ui em modo `allowCreate` · zero options + Enter cria nova tag.
           UX espelha o TagInput antigo · chips brand + Backspace remove +
           X individual remove + dedup case-insensitive. */}
        <MultiselectField
          id={inputId}
          value={tags}
          onChange={setTags}
          placeholder="Digite e pressione enter pra adicionar uma habilidade"
          allowCreate
        />
      </div>
    </div>
  );
}
