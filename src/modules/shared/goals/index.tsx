import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router';
import { ModuleHeader } from '@smartleader/ui';
import { GoalsListView } from './views/GoalsListView';
import { GoalsPlaceholderView } from './views/GoalsPlaceholderView';
import { TOP_TABS, activeTab } from './data/tabs';

/* Módulo de Metas · montado em /goals/* pelo App.tsx.

   As abas derivam da URL (invariante 16) e o clique navega, no mesmo arranjo do
   #80: nível 1 Metas · Plano de metas · OKRs, nível 2 (aba Metas) Lista · Ciclos
   · Pendências. Este PR entrega a Lista; as demais rotas mostram um placeholder
   até os PRs donos de cada tela entrarem. O OKR do #22 registra `/goals/okrs/*`
   no App.tsx, rota estática que vence este splat. */
export default function GoalsModule() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const active = activeTab(TOP_TABS, pathname);

  return (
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
        <Route path="list" element={<GoalsListView />} />
        <Route
          path="cycles"
          element={
            <GoalsPlaceholderView
              withSubTabs
              icon="calendar"
              title="Ciclos"
              subtitle="Os ciclos de contratação de metas aparecem aqui."
            />
          }
        />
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
        <Route
          path="plan/*"
          element={
            <GoalsPlaceholderView
              icon="target-04"
              title="Plano de metas"
              subtitle="O plano de metas e o acompanhamento das metas aparecem aqui."
            />
          }
        />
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
  );
}
