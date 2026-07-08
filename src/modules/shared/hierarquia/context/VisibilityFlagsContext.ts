import { createContext, useContext } from 'react';
import type { VisibilityFlags } from '../types';

/* Card spec · todas as flags nascem OFF. O Admin liga o que quiser expor. */
export const DEFAULT_FLAGS: VisibilityFlags = {
  leaderSeesExternal: false,
  leaderOpensExternal: false,
  collaboratorModuleEnabled: false,
  collaboratorSeesExternal: false,
  collaboratorOpensExternal: false,
  contact: {
    phone: { leader: false, collaborator: false },
    email: { leader: false, collaborator: false },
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
