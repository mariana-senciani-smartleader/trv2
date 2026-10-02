import { createContext } from 'react';

export type ProfileRole = 'superadmin' | 'admin' | 'admin-unit' | 'leader' | 'collaborator';

export interface ProfileInfo {
  id: ProfileRole;
  label: string;
  description: string;
}

export const ALL_PROFILES: ProfileInfo[] = [
  { id: 'superadmin', label: 'Super Admin', description: 'Operação interna Smartleader' },
  { id: 'admin', label: 'Administrador', description: 'Acesso completo ao sistema' },
  {
    id: 'admin-unit',
    label: 'Administrador comum',
    description: 'Administra apenas a própria unidade',
  },
  { id: 'leader', label: 'Líder', description: 'Gestão de equipe e metas' },
  { id: 'collaborator', label: 'Colaborador', description: 'Visão individual e tarefas' },
];

export interface ProfileContextValue {
  currentProfile: ProfileRole;
  setProfile: (profile: ProfileRole) => void;
  profileInfo: ProfileInfo;
  availableProfiles: ProfileInfo[];
}

export const ProfileContext = createContext<ProfileContextValue>({
  currentProfile: 'admin',
  setProfile: () => {},
  profileInfo: ALL_PROFILES[0],
  availableProfiles: ALL_PROFILES,
});
