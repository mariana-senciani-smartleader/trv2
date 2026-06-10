import { useId, useState } from 'react';
import { Icon, Input, RadioGroup } from '@smartleader/ui';
import { FieldLabel } from '../../NovaVaga/fields/FieldLabel';
import { Favicon } from '../../common/Favicon/Favicon';
import { AnimatedReveal } from '../AnimatedReveal';
import {
  COMO_ENCONTROU_OPTIONS,
  COMO_ENCONTROU_OUTRO,
} from '../../../data/como-encontrou-options';
import type { AplicacaoConfig, FieldRequirement } from '../../../data/aplicacao-fields';
import styles from './preview-sections.module.css';

export interface ComoEncontrouPreviewProps {
  config: AplicacaoConfig;
}

const isReq = (r: FieldRequirement) => r === 'required';

const ALL_OPTIONS = [...COMO_ENCONTROU_OPTIONS, COMO_ENCONTROU_OUTRO];

export function ComoEncontrouPreview({ config }: ComoEncontrouPreviewProps) {
  const [value, setValue] = useState<string>('');
  const [outroText, setOutroText] = useState('');
  const baseId = useId();
  const name = `como-encontrou-${baseId}`;

  return (
    <div className={styles.stack}>
      <div className={styles.field}>
        <FieldLabel required={isReq(config.comoEncontrou)}>
          Como encontrou a vaga
        </FieldLabel>
        <RadioGroup
          name={name}
          type="card"
          columns={2}
          value={value}
          onChange={setValue}
          options={ALL_OPTIONS.map((o) => ({
            value: o.value,
            label: o.label,
            icon: o.domain ? (
              <Favicon domain={o.domain} name={o.label} size={20} />
            ) : (
              <Icon name={o.icon ?? 'dots-horizontal'} size={20} />
            ),
          }))}
        />
        {/* "Outro" · revela um input pra digitar a origem (preview-local). */}
        <AnimatedReveal show={value === COMO_ENCONTROU_OUTRO.value}>
          <Input
            id={`${name}-outro`}
            label="Outro"
            value={outroText}
            onChange={(e) => setOutroText(e.target.value)}
            placeholder="Conte como você nos encontrou"
          />
        </AnimatedReveal>
      </div>
    </div>
  );
}
