import { useProfile } from '../../../hooks/useProfile';
import AdminInicio from './views/AdminInicio';
import LeaderInicio from './views/LeaderInicio';
import CollaboratorInicio from './views/CollaboratorInicio';
import SuperadminInicio from './views/SuperadminInicio';

export default function InicioModule() {
  const { currentProfile } = useProfile();

  if (currentProfile === 'superadmin') return <SuperadminInicio />;
  if (currentProfile === 'admin') return <AdminInicio />;
  if (currentProfile === 'leader') return <LeaderInicio />;
  return <CollaboratorInicio />;
}
