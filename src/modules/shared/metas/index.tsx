import { useProfile } from '../../../hooks/useProfile';
import AdminMetas from './views/AdminMetas';
import LeaderMetas from './views/LeaderMetas';
import CollaboratorMetas from './views/CollaboratorMetas';

export default function MetasModule() {
  const { currentProfile } = useProfile();

  if (currentProfile === 'admin') return <AdminMetas />;
  if (currentProfile === 'leader') return <LeaderMetas />;
  return <CollaboratorMetas />;
}
