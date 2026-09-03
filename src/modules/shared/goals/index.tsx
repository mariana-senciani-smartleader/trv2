import { ModuleHeader } from '@smartleader/ui';
import { GoalsListView } from './views/GoalsListView';

/* Abas de primeiro nível da tela de Metas.
 *
 * ESCOPO · este módulo é o starter point do fluxo "Inserir metas em massa": ele
 * existe pra acionar e demonstrar a importação, não pra reimplementar a tela de
 * Metas. As abas são decorativas, com a ativa fixa · não há state guardando rota
 * (isso seria roteamento soft, proibido pelo invariante #16) nem navegação, já
 * que "Plano de metas" não tem slug no registry e as outras folhas não têm
 * conteúdo aqui. Ligar as abas ao registry é tarefa separada, quando as demais
 * telas de Metas forem migradas. */
const TABS = [
  { label: 'Metas', active: true },
  { label: 'Plano de metas', active: false },
  { label: 'OKRs', active: false },
];

export default function GoalsModule() {
  return (
    <div>
      <ModuleHeader
        title="Metas"
        subtitle="Planeje, apure e tome decisões com base em resultados objetivos."
        tabs={TABS}
      />
      <GoalsListView />
    </div>
  );
}
