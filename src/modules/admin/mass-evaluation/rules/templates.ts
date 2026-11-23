import type { Competence, EvaluationTemplate, MassEvaluation, TemplateConfig } from '../types';

/* Modelos de avaliação · TS puro. O modelo leva só o que se repete de um ciclo
   para outro; período, participantes, respostas e status ficam de fora. */

export function configOf(evaluation: MassEvaluation): TemplateConfig {
  return structuredClone({
    introduction: evaluation.introduction,
    goal: evaluation.goal,
    hasScaleRange: evaluation.hasScaleRange,
    scales: evaluation.scales,
    isJustificationEnabled: evaluation.isJustificationEnabled,
    isJustificationMandatory: evaluation.isJustificationMandatory,
    isMinimumJustificationEnabled: evaluation.isMinimumJustificationEnabled,
    isCompetenceWeightEnabled: evaluation.isCompetenceWeightEnabled,
    groups: evaluation.groups,
    competences: evaluation.competences,
    visibility: evaluation.visibility,
    report: evaluation.report,
    notification: evaluation.notification,
    translations: evaluation.translations,
  });
}

/** Cópia independente da configuração · ids novos para competências e
    comportamentos, para editar a avaliação sem mexer no modelo. As chaves de
    tradução que apontam para esses ids são remapeadas junto. */
export function instantiateConfig(config: TemplateConfig, newId: (prefix: string) => string): TemplateConfig {
  const copy = structuredClone(config);
  const idMap = new Map<string, string>();
  const competences: Competence[] = copy.competences.map((c) => {
    const id = newId('comp');
    idMap.set(c.id, id);
    return {
      ...c,
      id,
      behaviors: c.behaviors.map((b) => {
        const bid = newId('beh');
        idMap.set(b.id, bid);
        return { ...b, id: bid };
      }),
    };
  });
  const remap = (table: Record<string, string>) =>
    Object.fromEntries(
      Object.entries(table).map(([key, value]) => {
        const parts = key.split('.');
        if (parts.length >= 2 && idMap.has(parts[1])) parts[1] = idMap.get(parts[1]) ?? parts[1];
        return [parts.join('.'), value];
      }),
    );
  return {
    ...copy,
    competences,
    translations: { en: remap(copy.translations.en), es: remap(copy.translations.es) },
  };
}

export interface TemplateSummary {
  competences: number;
  behaviors: number;
  scale: string;
  groups: string;
}

export function summarize(template: EvaluationTemplate): TemplateSummary {
  const { config } = template;
  const active = config.groups.filter((g) => g.isActive);
  return {
    competences: config.competences.length,
    behaviors: config.competences.reduce((sum, c) => sum + c.behaviors.length, 0),
    scale: `${config.scales.length} faixas · ${config.scales.map((s) => s.name).join(', ')}`,
    groups: active.length === 0 ? 'Nenhum grupo ativo' : active.map((g) => `${g.name} ${g.weight}%`).join(' · '),
  };
}

export function validateTemplateName(name: string, others: EvaluationTemplate[]): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) return 'Informe um nome para o modelo.';
  if (trimmed.length < 3) return 'Digite ao menos 3 caracteres';
  if (others.some((t) => t.name.trim().toLocaleLowerCase('pt-BR') === trimmed.toLocaleLowerCase('pt-BR'))) {
    return 'Já existe um modelo com esse nome.';
  }
  return undefined;
}
