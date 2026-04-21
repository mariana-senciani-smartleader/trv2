import { useProfile } from '../../../hooks/useProfile';
import AdminInicio from './views/AdminInicio';
import LeaderInicio from './views/LeaderInicio';
import CollaboratorInicio from './views/CollaboratorInicio';

export default function InicioModule() {
  const { currentProfile } = useProfile();

  if (currentProfile === 'admin') return <AdminInicio />;
  if (currentProfile === 'leader') return <LeaderInicio />;
  return <CollaboratorInicio />;
}
