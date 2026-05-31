import OkrsModuleContent from '../metas/components/OkrsModuleContent';

/**
 * Módulo de OKR · dismembrado de Metas. Reusa as tabs e a lógica do módulo de
 * metas (mesmos providers, que envolvem o App em main.tsx), mas é um ponto de
 * acesso próprio na sidebar. As abas Overview/OKR/Relatórios/Configurações vivem
 * no ModuleHeader. Vale pros 3 perfis (Admin/Líder/Colaborador) · o filtro de
 * abas por perfil acontece dentro de OkrsModuleContent.
 */
export default function OkrsModule() {
  return <OkrsModuleContent />;
}
