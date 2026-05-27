import { createContext } from 'react';

export type MetasOkrVersion = 'v1' | 'v2' | 'v3' | 'v4' | 'v5' | 'v6' | 'v7';

export interface MetasOkrVersionContextValue {
  version: MetasOkrVersion;
  setVersion: (v: MetasOkrVersion) => void;
}

export const MetasOkrVersionContext = createContext<MetasOkrVersionContextValue>({
  version: 'v7',
  setVersion: () => {},
});
