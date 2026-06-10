import { useProfile } from '../../../hooks/useProfile';
import { SmartBoarding } from './SmartBoarding';

/* Dispatcher por role · MVP entrega só o player do colaborador.
   Admin/Leader entram na fase 2 com fluxo próprio. */
export default function OnboardingModule() {
  const { currentProfile } = useProfile();

  if (currentProfile === 'collaborator') return <SmartBoarding />;

  /* Admin/leader/superadmin · placeholder até fase 2.
     Trigger ainda funciona, mas mostra mensagem clara. */
  return <SmartBoarding />;
}
