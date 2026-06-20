import { useCallback, useState } from 'react';
import type { CurrencyCode, Modalidade } from '../data/nova-vaga-options';
import {
  type AplicacaoConfig,
  type AplicacaoFieldKey,
  type FieldRequirement,
  INITIAL_APLICACAO_CONFIG,
} from '../data/aplicacao-fields';
import type { Facilitador } from '../data/facilitadores-types';
import {
  createEmptyWorkflow,
  type Workflow,
  type WorkflowStage,
  type WorkflowNotifications,
} from '../data/workflows';
import {
  PLATAFORMAS_DIVULGACAO,
  type PublicacaoState,
  type TipoPublicacao,
} from '../data/publicacao';

/* Confidencialidade da vaga (Step 1) · quais infos o candidato NÃO vê + dica
   de localização opcional (só faz sentido quando o endereço está oculto). */
export interface ConfidencialidadeState {
  ocultarLogo: boolean;
  ocultarNome: boolean;
  ocultarSalario: boolean;
  ocultarEndereco: boolean;
  adicionarDicaLocalizacao: boolean;
  dicaLocalizacao: string;
}

export interface NovaVagaState {
  // Step 1 · Seção 1 · Informações básicas
  title: string;
  area: string;
  level: string;
  schooling: string;
  openedAt: string;
  closedAt: string;
  language: string;

  // Step 1 · Seção 2 · Informações de localização
  address: string;
  modalidade: Modalidade | '';
  daysInOffice: string;
  negotiableDays: boolean;

  // Step 1 · Seção 3 · Informações de contrato
  contractType: string;
  period: string;
  workingHours: string;
  currency: CurrencyCode;
  salary: string;
  salaryToBeDiscussed: boolean;

  // Step 1 · Seção 4 · Descrição
  description: string;

  // Step 1 · Seção 5 · Confidencialidade
  confidencialidade: ConfidencialidadeState;

  // Step 2 · Formulário de aplicação · qual campo o candidato verá e
  // se é obrigatório · ver data/aplicacao-fields.ts
  aplicacao: AplicacaoConfig;

  // Step 3 · Workflow · fluxo de etapas do processo seletivo · null = empty
  // state · set = tela preenchida · ver data/workflows.ts
  workflow: Workflow | null;

  // Step 4 · Facilitadores · colaboradores que vão atuar no processo
  // · cada um com array de etapas (FACILITADOR_ETAPAS.id) · ver
  // data/facilitadores-types.ts
  facilitadores: Facilitador[];

  // Step 5 · Publicação · tipo (externa/interna/ambas) + plataformas
  // de divulgação habilitadas · ver data/publicacao.ts
  publicacao: PublicacaoState;
}

export const INITIAL_NOVA_VAGA_STATE: NovaVagaState = {
  title: '',
  area: '',
  level: '',
  schooling: '',
  openedAt: '',
  closedAt: '',
  language: '',

  address: '',
  modalidade: '',
  daysInOffice: '',
  negotiableDays: false,

  contractType: '',
  period: '',
  workingHours: '',
  currency: 'BRL',
  salary: '',
  salaryToBeDiscussed: false,

  description: '',

  confidencialidade: {
    ocultarLogo: false,
    ocultarNome: false,
    ocultarSalario: false,
    ocultarEndereco: false,
    adicionarDicaLocalizacao: false,
    dicaLocalizacao: '',
  },

  aplicacao: INITIAL_APLICACAO_CONFIG,

  workflow: null,

  facilitadores: [],

  publicacao: { tipo: 'externa', plataformas: [] },
};

export type NovaVagaErrors = Partial<Record<keyof NovaVagaState, string>>;

interface ValidateResult {
  ok: boolean;
  errors: NovaVagaErrors;
  firstErrorField?: keyof NovaVagaState;
}

/* Validação por step. Hoje só step 1 valida (title obrigatório). Steps 2-4
   são placeholders e passam direto. */
function validateStep1(state: NovaVagaState): ValidateResult {
  const errors: NovaVagaErrors = {};
  if (!state.title.trim()) {
    errors.title = 'Informe o título da vaga';
  }
  const firstErrorField = Object.keys(errors)[0] as keyof NovaVagaState | undefined;
  return { ok: Object.keys(errors).length === 0, errors, firstErrorField };
}

export function useNovaVagaForm(initialState?: NovaVagaState) {
  /* Seed · INITIAL na criação, estado hidratado na edição. `useState` ignora
     mudanças do arg após o mount · o router remonta a view (key={job.id}) ao
     trocar de vaga, então o seed re-aplica. */
  const seed = initialState ?? INITIAL_NOVA_VAGA_STATE;
  const [state, setState] = useState<NovaVagaState>(seed);
  const [errors, setErrors] = useState<NovaVagaErrors>({});

  /* Snapshot do estado inicial (congelado no mount via initializer lazy do
     useState) pra detectar mudança · habilita "Salvar alterações" só quando algo
     difere. Todo o NovaVagaState é serializável (sem File/Date/funções) e os
     mutators reconstroem objetos por spread (ordem de chaves estável), então o
     compare por JSON é determinístico. Volta a `false` se o usuário reverte
     manualmente um campo. */
  const [initialSnapshot] = useState(() => JSON.stringify(seed));
  const isDirty = JSON.stringify(state) !== initialSnapshot;

  const set = useCallback(
    <K extends keyof NovaVagaState>(field: K, value: NovaVagaState[K]) => {
      setState((prev) => ({ ...prev, [field]: value }));
      /* Limpa o erro do campo ao editar · UX padrão pra não persistir mensagens
         depois que o usuário corrige. */
      setErrors((prev) => {
        if (!(field in prev)) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      });
    },
    [],
  );

  /* Setter dedicado pro AplicacaoConfig · evita o ruído de fazer
     `set('aplicacao', { ...state.aplicacao, [field]: value })` em cada
     FieldConfigRow. Ergonomia melhor + mantém referência estável. */
  const setAplicacaoField = useCallback(
    (field: AplicacaoFieldKey, value: FieldRequirement) => {
      setState((prev) => ({
        ...prev,
        aplicacao: { ...prev.aplicacao, [field]: value },
      }));
    },
    [],
  );

  /* Mutators do Step 4 · Facilitadores. Cada um trabalha imutavelmente via
     setState((prev) => ...) e mantém a referência estável (useCallback). */

  /* Adiciona um ou mais facilitadores · ignora ids já presentes (dedupe). */
  const addFacilitadores = useCallback((colaboradorIds: string[]) => {
    setState((prev) => {
      const existing = new Set(prev.facilitadores.map((f) => f.colaboradorId));
      const newOnes: Facilitador[] = colaboradorIds
        .filter((id) => !existing.has(id))
        .map((id) => ({ colaboradorId: id, etapas: [] }));
      if (newOnes.length === 0) return prev;
      return { ...prev, facilitadores: [...prev.facilitadores, ...newOnes] };
    });
  }, []);

  /* Remove um ou mais facilitadores por id de colaborador. */
  const removeFacilitadores = useCallback((colaboradorIds: string[]) => {
    setState((prev) => {
      const remove = new Set(colaboradorIds);
      const next = prev.facilitadores.filter((f) => !remove.has(f.colaboradorId));
      if (next.length === prev.facilitadores.length) return prev;
      return { ...prev, facilitadores: next };
    });
  }, []);

  /* Desfazer (undo) de uma remoção · re-insere os facilitadores removidos na
     posição original (índice capturado antes da remoção), preservando as
     etapas. Dedupe por id · insere em ordem crescente de índice pra os índices
     não se deslocarem · clamp pro tamanho atual (mudança concorrente). */
  const restoreFacilitadores = useCallback(
    (items: { facilitador: Facilitador; index: number }[]) => {
      setState((prev) => {
        const existing = new Set(prev.facilitadores.map((f) => f.colaboradorId));
        const toAdd = items.filter(
          (it) => !existing.has(it.facilitador.colaboradorId),
        );
        if (toAdd.length === 0) return prev;
        const next = [...prev.facilitadores];
        for (const it of [...toAdd].sort((a, b) => a.index - b.index)) {
          const at = Math.min(Math.max(it.index, 0), next.length);
          next.splice(at, 0, it.facilitador);
        }
        return { ...prev, facilitadores: next };
      });
    },
    [],
  );

  /* Atualiza as etapas de um facilitador · usado quando o user toggla um
     chip de etapa no painel direito do modal. */
  const setFacilitadorEtapas = useCallback(
    (colaboradorId: string, etapas: string[]) => {
      setState((prev) => ({
        ...prev,
        facilitadores: prev.facilitadores.map((f) =>
          f.colaboradorId === colaboradorId ? { ...f, etapas } : f,
        ),
      }));
    },
    [],
  );

  /* ─── Mutators do Step 3 · Workflow ─────────────────────────── */

  /* Importa um workflow · clona pra não mutar o mock global. */
  const importWorkflow = useCallback((workflow: Workflow) => {
    setState((prev) => ({
      ...prev,
      workflow: {
        ...workflow,
        stages: workflow.stages.map((s) => ({ ...s })),
      },
    }));
  }, []);

  /* Reordena as etapas do MIOLO pela lista de ids · Triagem permanece
     primeira e Aprovados última (etapas fixas pegadas das pontas originais). */
  const reorderWorkflowStages = useCallback((orderedMiddleIds: string[]) => {
    setState((prev) => {
      if (!prev.workflow) return prev;
      const { stages } = prev.workflow;
      const byId = new Map(stages.map((s) => [s.id, s]));
      const first = stages[0];
      const last = stages[stages.length - 1];
      const middle = orderedMiddleIds
        .map((id) => byId.get(id))
        .filter((s): s is WorkflowStage => s != null && !s.fixed);
      return {
        ...prev,
        workflow: {
          ...prev.workflow,
          stages: [
            ...(first?.fixed ? [first] : []),
            ...middle,
            ...(last?.fixed ? [last] : []),
          ],
        },
      };
    });
  }, []);

  /* Remove o workflow · volta pro empty state. */
  const removeWorkflow = useCallback(() => {
    setState((prev) => ({ ...prev, workflow: null }));
  }, []);

  /* Cria um workflow vazio (só Triagem + Aprovados fixas) a partir do nome. */
  const createWorkflow = useCallback((name: string) => {
    setState((prev) => ({ ...prev, workflow: createEmptyWorkflow(name) }));
  }, []);

  /* Adiciona uma etapa no miolo · sempre ANTES da última etapa fixa
     (Aprovados) · mantém Triagem na frente. */
  const addWorkflowStage = useCallback((stage: WorkflowStage) => {
    setState((prev) => {
      if (!prev.workflow) return prev;
      const stages = [...prev.workflow.stages];
      const last = stages[stages.length - 1];
      const insertAt = last?.fixed ? stages.length - 1 : stages.length;
      stages.splice(insertAt, 0, stage);
      return { ...prev, workflow: { ...prev.workflow, stages } };
    });
  }, []);

  /* Atualiza uma etapa existente (edição) · substitui pela de mesmo id. */
  const updateWorkflowStage = useCallback((stage: WorkflowStage) => {
    setState((prev) => {
      if (!prev.workflow) return prev;
      const stages = prev.workflow.stages.map((s) =>
        s.id === stage.id ? stage : s,
      );
      return { ...prev, workflow: { ...prev.workflow, stages } };
    });
  }, []);

  /* Remove uma etapa do miolo (etapas fixas não são removíveis). */
  const removeWorkflowStage = useCallback((stageId: string) => {
    setState((prev) => {
      if (!prev.workflow) return prev;
      const stages = prev.workflow.stages.filter(
        (s) => s.id !== stageId || s.fixed,
      );
      return { ...prev, workflow: { ...prev.workflow, stages } };
    });
  }, []);

  /* Step 5 · tipo de publicação (externa/interna/ambas). */
  const setPublicacaoTipo = useCallback((tipo: TipoPublicacao) => {
    setState((prev) => ({
      ...prev,
      publicacao: { ...prev.publicacao, tipo },
    }));
  }, []);

  /* Step 5 · liga/desliga uma plataforma de divulgação. */
  const togglePlataforma = useCallback((id: string) => {
    setState((prev) => {
      const has = prev.publicacao.plataformas.includes(id);
      const plataformas = has
        ? prev.publicacao.plataformas.filter((p) => p !== id)
        : [...prev.publicacao.plataformas, id];
      return { ...prev, publicacao: { ...prev.publicacao, plataformas } };
    });
  }, []);

  /* Step 5 · "Adicionar todos" · liga/desliga todas as plataformas de uma vez. */
  const setAllPlataformas = useCallback((enabled: boolean) => {
    setState((prev) => ({
      ...prev,
      publicacao: {
        ...prev.publicacao,
        plataformas: enabled ? PLATAFORMAS_DIVULGACAO.map((p) => p.id) : [],
      },
    }));
  }, []);

  /* Salva a config do workflow (modal Configurar Workflow) atomicamente:
     · name · sempre vem do campo Geral (vence o nome do template)
     · replaceWith · se passado, troca as etapas pelas do template (clonadas)
       mantendo o id do workflow atual
     · notificationTemplateId · seleção da aba Notificações */
  const saveWorkflowConfig = useCallback(
    (config: {
      name: string;
      replaceWith?: Workflow | null;
      notifications?: WorkflowNotifications;
    }) => {
      setState((prev) => {
        if (!prev.workflow) return prev;
        const base = config.replaceWith
          ? {
              ...prev.workflow,
              stages: config.replaceWith.stages.map((s) => ({ ...s })),
            }
          : prev.workflow;
        return {
          ...prev,
          workflow: {
            ...base,
            name: config.name,
            /* Update parcial · só sobrescreve notificações se vierem (salvar só
               o título mantém as notificações atuais, e vice-versa). */
            notifications: config.notifications ?? base.notifications,
          },
        };
      });
    },
    [],
  );

  const validateStep = useCallback(
    (step: number): ValidateResult => {
      if (step === 1) {
        const result = validateStep1(state);
        setErrors(result.errors);
        return result;
      }
      /* Steps 2-4 não validam ainda. */
      return { ok: true, errors: {} };
    },
    [state],
  );

  const reset = useCallback(() => {
    setState(INITIAL_NOVA_VAGA_STATE);
    setErrors({});
  }, []);

  /* Indica se a descrição com IA pode ser acionada · precisa do mínimo viável
     pra gerar um texto contextualizado. */
  const canGenerateDescription =
    !!state.title.trim() && !!state.area && !!state.contractType;

  return {
    state,
    set,
    setAplicacaoField,
    addFacilitadores,
    removeFacilitadores,
    restoreFacilitadores,
    setFacilitadorEtapas,
    importWorkflow,
    reorderWorkflowStages,
    removeWorkflow,
    saveWorkflowConfig,
    createWorkflow,
    addWorkflowStage,
    updateWorkflowStage,
    removeWorkflowStage,
    setPublicacaoTipo,
    togglePlataforma,
    setAllPlataformas,
    errors,
    validateStep,
    reset,
    canGenerateDescription,
    isDirty,
  };
}
