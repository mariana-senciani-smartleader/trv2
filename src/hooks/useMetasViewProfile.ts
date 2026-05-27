import { useProfile } from './useProfile';
import { useMetasLeaderView } from './useMetasLeaderView';
import { resolveViewProfile, type MetasViewProfile } from '../modules/shared/metas/logic/visibility';

/**
 * Perfil de visualização efetivo do módulo Metas: combina o perfil global do
 * Nutshell (admin/leader/collaborator) com o sub-seletor de tipo de líder.
 */
export function useMetasViewProfile(): MetasViewProfile {
  const { currentProfile } = useProfile();
  const { leaderView } = useMetasLeaderView();
  return resolveViewProfile(currentProfile, leaderView);
}
