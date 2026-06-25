import { createContext, useContext } from 'react';
import type { VisibilityFlags } from '../types';

export const DEFAULT_FLAGS: VisibilityFlags = {
  leaderSeesExternal: true,
  leaderOpensExternal: false,
  collaboratorModuleEnabled: false,
  collaboratorSeesExternal: true,
  contact: {
    phone: { leader: true, collaborator: false },
    email: { leader: true, collaborator: true },
  },
};

export interface VisibilityFlagsContextValue {
  flags: VisibilityFlags;
  setFlags: (next: VisibilityFlags) => void;
}

export const VisibilityFlagsContext = createContext<VisibilityFlagsContextValue>({
  flags: DEFAULT_FLAGS,
  setFlags: () => {},
});

export function useVisibilityFlags(): VisibilityFlagsContextValue {
  return useContext(VisibilityFlagsContext);
}
