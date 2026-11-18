import { MetasProvider } from '../../../contexts/MetasProvider';
import { MetasViewSelectionProvider } from '../../../contexts/MetasViewSelectionProvider';
import { MetasCustomUnitsProvider } from '../../../contexts/MetasCustomUnitsProvider';
import OkrsModuleContent from './components/OkrsModuleContent';

/**
 * Módulo de OKR. As abas Overview/OKR/Relatórios/Configurações vivem no
 * ModuleHeader. Vale pros 3 perfis (Admin/Líder/Colaborador) · o filtro de abas por
 * perfil acontece dentro de OkrsModuleContent.
 *
 * A pasta se chamava `shared/metas` e virou `shared/okrs` em 26/10/2026, na revisão
 * de DS do Bruno · "Metas" é o módulo do #83/#76/#77/#80 (`shared/goals`), e dois
 * nomes para dois assuntos diferentes estavam colidindo. Esta pasta sempre foi OKR.
 *
 * Os três providers moraram no `main.tsx`, envolvendo o `<App />`, até 25/10/2026 ·
 * desceram pra cá na mesma revisão, porque estado de um módulo não tem o que fazer
 * montado no app inteiro. Nenhum consumidor vive fora daqui, então o escopo da rota
 * basta.
 *
 * ⚠️ **A ordem importa.** O `MetasViewSelectionProvider` fica POR FORA porque o
 * `MetasProvider` depende dele: o Administrador comum é uma sub-escolha do perfil
 * Admin (o seletor do topo), e é ela que define a unidade cujas configurações o
 * provider lê e grava. Não reordenar.
 */
export default function OkrsModule() {
  return (
    <MetasViewSelectionProvider>
      <MetasProvider>
        <MetasCustomUnitsProvider>
          <OkrsModuleContent />
        </MetasCustomUnitsProvider>
      </MetasProvider>
    </MetasViewSelectionProvider>
  );
}
