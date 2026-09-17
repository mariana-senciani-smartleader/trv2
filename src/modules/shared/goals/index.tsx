import { Navigate, Route, Routes } from 'react-router';
import { CalendarClock, ClipboardList, ListChecks, Target } from 'lucide-react';
import { EmptyState } from '@smartleader/ui';

import { GoalsShell } from './components/GoalsShell';
import { GoalPlansView } from './views/GoalPlansView';
import { GoalTrackingView } from './views/GoalTrackingView';
import { GoalAppraisalView } from './views/GoalAppraisalView';
import { ToastProvider } from '../../../components/Toast/ToastProvider';
import { GoalPlanDetailView } from './views/GoalPlanDetailView';
import { PlanConfigListView } from './views/PlanConfigListView';
import { PlanConfigFormView } from './views/PlanConfigFormView';

interface PlaceholderProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  withFolderTabs?: boolean;
}

function Placeholder({ icon, title, subtitle, withFolderTabs }: PlaceholderProps) {
  return (
    <GoalsShell planTabs={withFolderTabs}>
      <EmptyState icon={icon} title={title} subtitle={subtitle} />
    </GoalsShell>
  );
}

/* Módulo de Metas · montado em /goals/* pelo App.tsx.

   Dois níveis de aba, ambos derivados da URL (invariante 16):
     nível 1  Metas · Plano de metas · OKRs
     nível 2  (dentro de Plano de metas) Plano de metas · Acompanhamento · Configurações

   Os slugs `list`, `cycles`, `pending` e `okrs` já estavam no registry de
   navegação, então o check:routes passa sem tocar em routes.ts. `plan` e seus
   filhos não são itens de menu · são rotas internas do módulo, e o guardrail só
   cobra slug de item selecionável do SideMenu. */
export default function GoalsModule() {
  return (
    /* Confirmação de sucesso do módulo · fica na raiz para o toast sobreviver à
       navegação que acontece logo depois de salvar. */
    <ToastProvider>
      <Routes>
      <Route path="/" element={<Navigate to="list" replace />} />

      {/* Nível 1 · Metas */}
      <Route
        path="list"
        element={
          <Placeholder
            icon={<ListChecks size={28} />}
            title="Metas"
            subtitle="A listagem de metas individuais e por equipe entra em fase futura."
          />
        }
      />
      <Route
        path="cycles"
        element={
          <Placeholder
            icon={<CalendarClock size={28} />}
            title="Ciclos"
            subtitle="Os ciclos de contratação de metas aparecem aqui."
          />
        }
      />
      <Route
        path="pending"
        element={
          <Placeholder
            icon={<ClipboardList size={28} />}
            title="Pendências"
            subtitle="Metas aguardando aceite ou apuração aparecem aqui."
          />
        }
      />

      {/* Nível 1 · Plano de metas. A rota estática vence a dinâmica no ranking
          do React Router, então `tracking` e `settings` não caem no :personId. */}
      <Route path="plan" element={<GoalPlansView />} />
      <Route path="plan/tracking" element={<GoalTrackingView />} />
      <Route path="plan/tracking/:goalId/appraise" element={<GoalAppraisalView />} />
      <Route path="plan/settings" element={<PlanConfigListView />} />
      <Route path="plan/settings/new" element={<PlanConfigFormView />} />
      <Route path="plan/settings/:configId" element={<PlanConfigFormView />} />
      <Route path="plan/:personId" element={<GoalPlanDetailView />} />

      {/* Nível 1 · OKRs */}
      <Route
        path="okrs"
        element={
          <Placeholder
            icon={<Target size={28} />}
            title="OKRs"
            subtitle="Objetivos e resultados-chave do ciclo aparecem aqui."
          />
        }
      />

      <Route path="*" element={<Navigate to="list" replace />} />
      </Routes>
    </ToastProvider>
  );
}
