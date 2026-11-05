import { useState, useCallback, type ReactNode } from 'react';
import { ProfileContext, ALL_PROFILES, type ProfileRole } from './ProfileContext';

function getStoredProfile(): ProfileRole {
  try {
    const stored = localStorage.getItem('sl-profile');
    if (
      stored === 'superadmin' ||
      stored === 'admin' ||
      stored === 'leader' ||
      stored === 'collaborator'
    ) return stored;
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
