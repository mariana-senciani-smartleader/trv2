import { useProfile } from '../../../hooks/useProfile';
import AdminMetas from './views/AdminMetas';
import LeaderMetas from './views/LeaderMetas';
import CollaboratorMetas from './views/CollaboratorMetas';

export default function MetasModule() {
  const { currentProfile } = useProfile();

  /* Administrador comum usa a MESMA view do Admin · ele administra as mesmas telas, e o
     que muda é o escopo do dado (só a própria unidade), resolvido lá dentro por
     `computeMetasVisibility`. Sem esta linha ele cairia na view de Colaborador, que é
     outra tela e não só outro recorte. */
  if (currentProfile === 'admin' || currentProfile === 'admin-unit') return <AdminMetas />;
  if (currentProfile === 'leader') return <LeaderMetas />;
  return <CollaboratorMetas />;
}
