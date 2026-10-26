import type { ProfileRole } from '../../../../contexts/ProfileContext';

/* Quem é "eu" no protótipo · o Nutshell não tem usuário logado, então cada
   perfil do DevFloatingBar vira uma pessoa do quadro mock. O Líder tem equipe
   de seis pessoas; o Colaborador só se autoavalia. */
const EVALUATOR_BY_PROFILE: Record<ProfileRole, string> = {
  superadmin: 'emp-1',
  admin: 'emp-1',
  leader: 'emp-3',
  collaborator: 'emp-8',
};

export function evaluatorIdFor(profile: ProfileRole): string {
  return EVALUATOR_BY_PROFILE[profile];
}

/** Admin e superadmin veem a gestão · Líder e Colaborador veem a lista do avaliador. */
export function isManager(profile: ProfileRole): boolean {
  return profile === 'admin' || profile === 'superadmin';
}
