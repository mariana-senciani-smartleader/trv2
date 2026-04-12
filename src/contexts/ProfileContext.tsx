import { createContext, useState, useCallback, type ReactNode } from 'react';

type ProfileRole = 'admin' | 'leader' | 'collaborator';

interface ProfileInfo {
  id: ProfileRole;
  label: string;
  description: string;
}

const ALL_PROFILES: ProfileInfo[] = [
  { id: 'admin', label: 'Administrador', description: 'Acesso completo ao sistema' },
  { id: 'leader', label: 'Líder', description: 'Gestão de equipe e metas' },
  { id: 'collaborator', label: 'Colaborador', description: 'Visão individual e tarefas' },
];

interface ProfileContextValue {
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

function getStoredProfile(): ProfileRole {
  try {
    const stored = localStorage.getItem('sl-profile');
    if (stored === 'admin' || stored === 'leader' || stored === 'collaborator') return stored;
  } catch { /* ignore */ }
  return 'admin';
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [currentProfile, setCurrentProfile] = useState<ProfileRole>(getStoredProfile);

  const setProfile = useCallback((profile: ProfileRole) => {
    setCurrentProfile(profile);
    localStorage.setItem('sl-profile', profile);
  }, []);

  const profileInfo = ALL_PROFILES.find((p) => p.id === currentProfile) ?? ALL_PROFILES[0];
  const availableProfiles = ALL_PROFILES.filter((p) => p.id !== currentProfile);

  return (
    <ProfileContext.Provider value={{ currentProfile, setProfile, profileInfo, availableProfiles }}>
      {children}
    </ProfileContext.Provider>
  );
}
