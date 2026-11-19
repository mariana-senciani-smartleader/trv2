import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { ArrowLeft, ArrowRight, Check, ChevronLeft } from 'lucide-react';
import { Button, Input, Select, Tabs, Toggle, type TabItem } from '@smartleader/ui';

import {
  findConfig,
  newConfigDraft,
  setClosingGoalsAllowed,
  setEvidenceRequired,
} from '../data/plan-configs';
import { formatSavedAt, goalsRoleOf, mayEditPlanRules } from '../rules';
import { useProfile } from '../../../../hooks/useProfile';
import type { PlanConfigDraft } from '../types';
import styles from '../styles/settings.module.css';
import shell from '../styles/goals.module.css';

const FORM_TABS: TabItem[] = [
  { label: 'Configurações' },
  { label: 'Pessoas do plano' },
  { label: 'Ciclos' },
];

const YEAR_OPTIONS = [
  { value: '2026', label: '2026' },
  { value: '2025', label: '2025' },
  { value: '2024', label: '2024' },
];

interface RuleRowProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description: string;
  /** Campo numérico que só faz sentido com a regra ligada. */
  field?: { value: number; onChange: (value: number) => void };
  /** Redundante com o guarda de rota · defesa em profundidade, de propósito. */
  disabled?: boolean;
}

function RuleRow({ checked, onChange, label, description, field, disabled }: RuleRowProps) {
  return (
    <div className={styles.rule}>
      <div className={styles.ruleToggle}>
        <Toggle checked={checked} onChange={onChange} disabled={disabled} aria-label={label} />
      </div>
      <div className={styles.ruleText}>
        <span className={styles.ruleLabel}>{label}</span>
        <p className={styles.ruleDescription}>{description}</p>
      </div>
      {field && (
        <div className={styles.ruleField}>
          <Input
            type="number"
            min={0}
            value={String(field.value)}
            disabled={!checked}
            aria-label={label}
            onChange={(e) => field.onChange(Number(e.target.value))}
          />
        </div>
      )}
    </div>
  );
}

function Card({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}>{title}</h2>
      {hint && <p className={styles.cardHint}>{hint}</p>}
      <div className={styles.cardBody}>{children}</div>
    </section>
  );
}

/* Configuração do plano de metas · página inteira, sem o ModuleHeader do
   módulo. É o que o print mostra: o link de volta e o título substituem a
   casca, porque o formulário é um fluxo próprio (3 passos) e não uma aba. */
export function PlanConfigFormView() {
  const navigate = useNavigate();
  const { configId } = useParams();
  const existing = findConfig(configId);

  const [draft, setDraft] = useState<PlanConfigDraft>(() => {
    const base = newConfigDraft();
    return existing ? { ...base, name: existing.name, year: existing.year } : base;
  });
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [tab, setTab] = useState('Configurações');

  const { currentProfile } = useProfile();
  /* Só Admin altera as regras do plano · gestor e colaborador leem. Os controles
     ficam visíveis e desabilitados em vez de sumirem: some é pior, porque o
     gestor precisa SABER qual regra está valendo para trabalhar dentro dela. */
  const role = goalsRoleOf(currentProfile);
  const canEdit = mayEditPlanRules(role);

  /* Toda edição marca o autosave · o protótipo não tem backend, mas o rodapé
     de "Salvo em" é parte do que a tela comunica. */
  if (!canEdit) return <Navigate to="/goals/plan" replace />;

  const update = (patch: Partial<PlanConfigDraft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setSavedAt(new Date());
  };

  const updateRules = (patch: Partial<PlanConfigDraft['rules']>) => {
    setDraft((d) => ({ ...d, rules: { ...d.rules, ...patch } }));
    setSavedAt(new Date());
  };

  return (
    <div>
      {/* Mesma anatomia do `ModuleHeader` do DS · faixa branca sangrando até a
          borda e o card de abas puxado para dentro dela. Este fluxo não usa o
          `ModuleHeader` porque não é um módulo: é um formulário de três passos,
          com link de volta no lugar do título de módulo. */}
      <div className={styles.formHero}>
        <div className={styles.formHeroContent}>
          <button
            type="button"
            className={styles.formBack}
            onClick={() => navigate('/goals/plan/settings')}
          >
            <ChevronLeft size={18} />
            Voltar para a lista de configurações de planos
          </button>
          <h1 className={styles.formTitle}>
            {existing ? existing.name : 'Nova configuração de plano de metas'}
          </h1>
        </div>
      </div>

      <div className={styles.formTabsCard}>
        <div className={styles.formTabsCardInner}>
          <Tabs items={FORM_TABS} value={tab} onChange={setTab} />
        </div>
      </div>

      <div className={`${shell.body} ${styles.formPage}`}>
      {tab === 'Configurações' && (
        <div className={styles.formStack}>
          <Card title="Nome do plano de metas">
            <div className={styles.nameField}>
              <Input
                aria-label="Nome do plano de metas"
                value={draft.name}
                onChange={(e) => update({ name: e.target.value })}
              />
            </div>
          </Card>

          <Card title="Período do plano de metas" hint="Defina o ano vigente do plano">
            <div className={styles.yearField}>
              <Select
                id="plan-config-year"
                ariaLabel="Ano vigente do plano"
                value={String(draft.year)}
                options={YEAR_OPTIONS}
                onChange={(v) => update({ year: Number(v) })}
              />
            </div>
          </Card>

          <Card title="Regras do plano de metas">
            <div className={styles.ruleList}>
              <RuleRow
                checked={draft.rules.minGoals.enabled}
                onChange={(enabled) =>
                  updateRules({ minGoals: { ...draft.rules.minGoals, enabled } })
                }
                label="Quantidade mínima de metas"
                description="Defina a quantidade mínima de metas que cada colaborador precisa criar."
                field={{
                  value: draft.rules.minGoals.value,
                  onChange: (value) => updateRules({ minGoals: { ...draft.rules.minGoals, value } }),
                }}
              />
              <RuleRow
                checked={draft.rules.maxGoals.enabled}
                onChange={(enabled) =>
                  updateRules({ maxGoals: { ...draft.rules.maxGoals, enabled } })
                }
                label="Quantidade máxima de metas"
                description="Defina a quantidade máxima de metas que cada colaborador precisa criar."
                field={{
                  value: draft.rules.maxGoals.value,
                  onChange: (value) => updateRules({ maxGoals: { ...draft.rules.maxGoals, value } }),
                }}
              />
              <RuleRow
                checked={draft.rules.weightsMustTotal100}
                onChange={(weightsMustTotal100) => updateRules({ weightsMustTotal100 })}
                label="Soma dos pesos das metas deve totalizar 100%"
                description="Cada colaborador deve atribuir pesos às suas metas, garantindo que a soma total seja exatamente 100%."
              />
              <RuleRow
                checked={draft.rules.allowOneTimeGoals}
                onChange={(allowOneTimeGoals) => updateRules({ allowOneTimeGoals })}
                label="Permitir criar metas pontuais"
                description="Os colaboradores poderão criar metas pontuais que não fazem parte do plano de metas."
              />
              {/* Flag do card 86ak6ehbg. O estado vale por cliente e atinge todos
                  os planos dele, então escreve no store fora do draft · é o que o
                  DoD pede ("persistido por cliente e aplicado a todos os planos"). */}
              <RuleRow
                checked={draft.rules.allowClosingGoals}
                onChange={(allowClosingGoals) => {
                  if (!setClosingGoalsAllowed(allowClosingGoals, role)) return;
                  updateRules({ allowClosingGoals });
                }}
                disabled={!canEdit}
                label="Permitir encerrar metas"
                description="O gestor e o Admin poderão encerrar uma meta em andamento, preservando o resultado apurado até o mês de referência e liberando o peso dela para novas metas."
              />
              {/* Switch do card 86ak6tjyf. Mesmo desenho da flag acima: o estado
                  vale por cliente e atinge todos os planos, então escreve no store
                  fora do draft. Ligar não reabre apuração antiga · a regra só vale
                  do momento da ativação em diante. */}
              <RuleRow
                checked={draft.rules.evidenceRequired}
                onChange={(evidenceRequired) => {
                  if (!setEvidenceRequired(evidenceRequired, role)) return;
                  updateRules({ evidenceRequired });
                }}
                disabled={!canEdit}
                label="Evidência obrigatória na apuração"
                description="A apuração de qualquer meta do plano só será aceita com pelo menos um arquivo de evidência anexado. Apurações salvas antes da ativação seguem válidas."
              />
            </div>
          </Card>

          <Card title="Regras do range de metas">
            <div className={styles.ruleList}>
              <RuleRow
                checked={draft.rangeRules.defaultRange}
                onChange={(defaultRange) =>
                  update({ rangeRules: { ...draft.rangeRules, defaultRange } })
                }
                label="Range padrão"
                description="Defina os valores padrões de range mínimo e máximo. Os valores definidos serão aplicados a novas metas."
              />
              <RuleRow
                checked={draft.rangeRules.fieldVisibility}
                onChange={(fieldVisibility) =>
                  update({ rangeRules: { ...draft.rangeRules, fieldVisibility } })
                }
                label="Visibilidade de campos de range"
                description="Defina quais campos serão apresentados aos colaboradores."
              />
            </div>
          </Card>
        </div>
      )}

      {tab === 'Pessoas do plano' && (
        <Card title="Pessoas do plano" hint="A seleção de pessoas do plano entra em fase futura.">
          <span />
        </Card>
      )}

      {tab === 'Ciclos' && (
        <Card title="Ciclos" hint="A configuração de ciclos do plano entra em fase futura.">
          <span />
        </Card>
      )}

      <div className={styles.footerBar}>
        {savedAt && (
          <span className={styles.savedNote}>
            <Check size={16} className={styles.savedIcon} />
            Salvo em {formatSavedAt(savedAt)}
          </span>
        )}
        <span className={styles.footerSpacer} />
        <Button variant="secondary" disabled iconLeading={<ArrowLeft size={16} />}>
          Anterior
        </Button>
        <Button
          iconTrailing={<ArrowRight size={16} />}
          onClick={() => setTab(tab === 'Configurações' ? 'Pessoas do plano' : 'Ciclos')}
        >
          Próximo
        </Button>
        </div>
      </div>
    </div>
  );
}
