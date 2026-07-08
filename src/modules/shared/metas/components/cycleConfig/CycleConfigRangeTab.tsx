import { Icon, Input, Select, Toggle, Tooltip } from '@smartleader/ui';
import {
  ELASTIC_FIELDS_OPTIONS,
  type ElasticFieldsVisibility,
  type RangeTabState,
} from '../../logic/rangeConfig';
import RangeVisibilityControl from './RangeVisibilityControl';
import styles from './cycleConfig.module.css';

interface CycleConfigRangeTabProps {
  state: RangeTabState;
  onChange: (next: RangeTabState) => void;
}

/* Aba "Range" da Configuração do Ciclo de Metas.
   Seções: Nível Empresa · Regras do range de metas · Visibilidade das Configurações.
   A última (RangeVisibilityControl) é o foco do card 86agk3ba8. */
export default function CycleConfigRangeTab({ state, onChange }: CycleConfigRangeTabProps) {
  const patch = (partial: Partial<RangeTabState>) => onChange({ ...state, ...partial });

  return (
    <div className={styles.tabBody}>
      {/* ── Nível Empresa ─────────────────────────────────────────────── */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Nível Empresa</h3>

        <div className={styles.toggleRow}>
          <Toggle
            size="sm"
            checked={state.companyLevelEnabled}
            onChange={checked => patch({ companyLevelEnabled: checked })}
            aria-label="Habilitar range padrão nas metas da empresa"
          />
          <div className={styles.toggleText}>
            <span className={styles.toggleLabel}>Habilitar range padrão nas metas da empresa?</span>
            <span className={styles.toggleDescription}>
              Ativado, a empresa fixa o range de todas as metas. Desativado, o range pode ser
              definido pelo colaborador na sua meta.
            </span>
          </div>
        </div>

        {state.companyLevelEnabled && (
          <div className={styles.fieldBlock}>
            <span className={styles.fieldGroupLabel}>
              Defina o range para as metas
              <Tooltip text="Piso e teto aplicados às metas da empresa." side="top">
                <Icon name="help-circle" variant="single" size={14} strokeWidth={1.67} />
              </Tooltip>
            </span>
            <div className={styles.fieldRow}>
              <Input
                id="company-range-from"
                label="De"
                value={state.companyRangeFrom}
                onChange={e => patch({ companyRangeFrom: e.target.value })}
              />
              <Input
                id="company-range-to"
                label="Até"
                value={state.companyRangeTo}
                onChange={e => patch({ companyRangeTo: e.target.value })}
              />
            </div>
          </div>
        )}
      </section>

      {/* ── Visibilidade de campos do range ──────────────────────────── */}
      <section className={styles.section}>
        <div className={styles.toggleText}>
          <span className={styles.toggleLabel}>Visibilidade de campos do range</span>
          <span className={styles.toggleDescription}>
            Defina quais tipos de campos serão apresentados aos colaboradores.
          </span>
          <div className={styles.inlineSelect}>
            <Select
              id="elastic-fields-visibility"
              options={ELASTIC_FIELDS_OPTIONS}
              value={state.elasticFieldsVisibility}
              searchable={false}
              onChange={value =>
                patch({ elasticFieldsVisibility: value as ElasticFieldsVisibility })
              }
            />
          </div>
        </div>
      </section>

      {/* ── Visibilidade das Configurações · card 86agk3ba8 ──────────── */}
      <RangeVisibilityControl
        value={state.visibility}
        onChange={visibility => patch({ visibility })}
        elasticityRules={state.elasticityRules}
        onElasticityRulesChange={elasticityRules => patch({ elasticityRules })}
      />
    </div>
  );
}
