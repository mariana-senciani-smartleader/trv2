import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import { ModuleHeader } from '@smartleader/ui';
import { GoalsListView } from './views/GoalsListView';
import { GoalsCyclesView } from './views/GoalsCyclesView';
import { GoalsPlaceholderView } from './views/GoalsPlaceholderView';
import { GoalPlansView } from './views/GoalPlansView';
import { GoalTrackingView } from './views/GoalTrackingView';
import { GoalAppraisalView } from './views/GoalAppraisalView';
import { GoalPlanDetailView } from './views/GoalPlanDetailView';
import { PlanConfigListView } from './views/PlanConfigListView';
import { PlanConfigFormView } from './views/PlanConfigFormView';
import { TOP_TABS, activeTab } from './data/tabs';
import { GoalsToastProvider } from './toast/GoalsToastProvider';

/* Módulo de Metas · montado em /goals/* pelo App.tsx.

   As abas derivam da URL (invariante 16) e o clique navega. Nível 1 (Metas ·
   Plano de metas · OKRs) é desenhado AQUI, uma vez só, para todas as rotas; o
   nível 2 é de cada tela (`GoalsSubHeader` na aba Metas, o sub-header do
   `GoalsShell` no Plano de metas). Antes do merge os dois lados desenhavam o
   nível 1 · a `main` no módulo e o `GoalsShell` desta branch na tela, o que
   renderizava dois ModuleHeader empilhados em `/goals/plan`.

   Lista e Ciclos têm tela (a Lista veio do #83, os Ciclos do #51, já na `main`);
   Pendências segue placeholder até o PR dono entrar. O Plano de metas é o que
   este PR entrega. O OKR do #22 registra `/goals/okrs/*` no App.tsx, rota
   estática que vence este splat.

   `list`, `cycles`, `pending` e `okrs` já estão no registry de navegação. As
   rotas de `plan` não são itens de menu: são internas do módulo, e o
   check:routes só cobra slug de item selecionável do SideMenu. */
export default function GoalsModule() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const active = activeTab(TOP_TABS, pathname);

  return (
    /* Confirmação de sucesso do módulo · fica na raiz para o toast sobreviver à
       navegação que acontece logo depois de salvar. */
    <GoalsToastProvider>
      <div>
        <ModuleHeader
          title="Metas"
          subtitle="Planeje, apure e tome decisões com base em resultados objetivos."
          tabs={TOP_TABS.map((t) => ({ label: t.label, active: t.id === active.id }))}
          /* O ModuleHeader devolve o rótulo, não o id · é a API do DS. */
          onTabChange={(label) => {
            const tab = TOP_TABS.find((t) => t.label === label);
            if (tab) navigate(tab.path);
          }}
        />
        <Routes>
          <Route index element={<Navigate to="list" replace />} />

          {/* Nível 1 · Metas. Lista do #83 e Ciclos do #51, as duas já na `main`;
              Pendências espera o PR dono dela. */}
          <Route path="list" element={<GoalsListView />} />
          <Route path="cycles" element={<GoalsCyclesView />} />
          <Route
            path="pending"
            element={
              <GoalsPlaceholderView
                withSubTabs
                icon="clipboard"
                title="Pendências"
                subtitle="Metas aguardando aceite ou apuração aparecem aqui."
              />
            }
          />

          {/* Nível 1 · Plano de metas · é o que este PR entrega, no lugar do
              placeholder que a `main` tinha. A rota estática vence a dinâmica no
              ranking do React Router, então `tracking` e `settings` não caem no
              `:personId`. */}
          <Route path="plan" element={<GoalPlansView />} />
          <Route path="plan/tracking" element={<GoalTrackingView />} />
          <Route path="plan/tracking/:goalId/appraise" element={<GoalAppraisalView />} />
          <Route path="plan/settings" element={<PlanConfigListView />} />
          <Route path="plan/settings/new" element={<PlanConfigFormView />} />
          <Route path="plan/settings/:configId" element={<PlanConfigFormView />} />
          <Route path="plan/:personId" element={<GoalPlanDetailView />} />

          {/* Nível 1 · OKRs · o #22 registra `/goals/okrs/*` no App.tsx, rota
              estática que vence este splat. */}
          <Route
            path="okrs/*"
            element={
              <GoalsPlaceholderView
                icon="target-04"
                title="OKRs"
                subtitle="Objetivos e resultados-chave do ciclo aparecem aqui."
              />
            }
          />

          <Route path="*" element={<Navigate to="list" replace />} />
        </Routes>
      </div>
    </GoalsToastProvider>
  );
}
