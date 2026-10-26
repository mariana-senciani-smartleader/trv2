import { useProfile } from './useProfile';
import { useMetasViewSelection } from './useMetasViewSelection';
import { resolveViewProfile, type MetasViewProfile } from '../modules/shared/metas/logic/visibility';

/**
 * Perfil de visualização efetivo do módulo Metas: combina o perfil global do
 * Nutshell (admin/leader/collaborator) com o sub-seletor do topo, que desdobra
 * Líder em Org/Time e Admin em conta/unidade.
 */
export function useMetasViewProfile(): MetasViewProfile {
  const { currentProfile } = useProfile();
  const { leaderView, adminView } = useMetasViewSelection();
  return resolveViewProfile(currentProfile, leaderView, adminView);
}
