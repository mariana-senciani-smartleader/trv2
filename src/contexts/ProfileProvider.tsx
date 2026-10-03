import { useState, useCallback, type ReactNode } from 'react';
import { ProfileContext, ALL_PROFILES, type ProfileRole } from './ProfileContext';

/* Valida contra o CATÁLOGO, não contra uma lista repetida à mão · a lista fixa que
   existia aqui não conhecia perfis novos e os engolia silenciosamente, devolvendo
   'admin' (foi o que aconteceu ao introduzir o Administrador comum). Derivando de
   `ALL_PROFILES`, perfil novo passa a valer sem tocar nesta função. */
function getStoredProfile(): ProfileRole {
  try {
    const stored = localStorage.getItem('sl-profile');
    if (stored && ALL_PROFILES.some(p => p.id === stored)) return stored as ProfileRole;
  } catch { /* ignore */ }
  return 'admin';
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [currentProfile, setCurrentProfile] = useState<ProfileRole>(getStoredProfile);

  const setProfile = useCallback((profile: ProfileRole) => {
    setCurrentProfile(profile);
    try { localStorage.setItem('sl-profile', profile); } catch { /* ignore */ }
  }, []);

  const profileInfo = ALL_PROFILES.find((p) => p.id === currentProfile) ?? ALL_PROFILES[0];
  const availableProfiles = ALL_PROFILES.filter((p) => p.id !== currentProfile);

  return (
    <ProfileContext.Provider value={{ currentProfile, setProfile, profileInfo, availableProfiles }}>
      {children}
    </ProfileContext.Provider>
  );
}
