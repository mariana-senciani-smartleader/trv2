import {
  APLICACAO_SECTIONS,
  type AplicacaoConfig,
  type AplicacaoFieldKey,
  type FieldRequirement,
} from '../../../data/aplicacao-fields';
import { ConfigAccordion } from '../ConfigAccordion';
import { FieldConfigRow } from '../FieldConfigRow';
import styles from './AplicacaoConfig.module.css';

export interface AplicacaoConfigProps {
  config: AplicacaoConfig;
  onChange: (field: AplicacaoFieldKey, value: FieldRequirement) => void;
  /** Click num controle de uma seção · rola o preview até ela (scroll-sync). */
  onSectionActivate?: (sectionId: string) => void;
}

/* Coluna esquerda do step 2 · render data-driven pelo APLICACAO_SECTIONS.
   Cada seção vira um accordion (defaultOpen=true matches Figma 39:3796).
   Cada campo dentro da seção vira um FieldConfigRow com label + segmented. */
export function AplicacaoConfig({
  config,
  onChange,
  onSectionActivate,
}: AplicacaoConfigProps) {
  return (
    <div className={styles.stack}>
      {APLICACAO_SECTIONS.map((section) => (
        <div key={section.id} data-section={section.id}>
          <ConfigAccordion
            title={section.title}
            iconName={section.iconName}
            defaultOpen
          >
            {section.fields.map((field) => (
              <FieldConfigRow
                key={field.key}
                label={field.label}
                value={config[field.key]}
                onChange={(value) => {
                  onChange(field.key, value);
                  /* Rola o preview até a seção (rAF · deixa a seção montar antes,
                     no caso de habilitar). Não rola ao esconder ("Não"). */
                  if (value !== 'hidden') {
                    requestAnimationFrame(() => onSectionActivate?.(section.id));
                  }
                }}
              />
            ))}
          </ConfigAccordion>
        </div>
      ))}
    </div>
  );
}
