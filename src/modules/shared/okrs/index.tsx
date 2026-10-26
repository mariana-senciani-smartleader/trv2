import { MetasProvider } from '../../../contexts/MetasProvider';
import { MetasViewSelectionProvider } from '../../../contexts/MetasViewSelectionProvider';
import { MetasCustomUnitsProvider } from '../../../contexts/MetasCustomUnitsProvider';
import OkrsModuleContent from '../metas/components/OkrsModuleContent';

/**
 * Módulo de OKR · dismembrado de Metas. Reusa as tabs e a lógica do módulo de
 * metas, mas é um ponto de acesso próprio na sidebar. As abas
 * Overview/OKR/Relatórios/Configurações vivem no ModuleHeader. Vale pros 3 perfis
 * (Admin/Líder/Colaborador) · o filtro de abas por perfil acontece dentro de
 * OkrsModuleContent.
 *
 * Os três providers moraram no `main.tsx`, envolvendo o `<App />`, até 25/10/2026 ·
 * desceram pra cá na revisão de DS do Bruno, porque estado de um módulo não tem o
 * que fazer montado no app inteiro. Nenhum consumidor vive fora de
 * `shared/metas`, então o escopo da rota basta.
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
