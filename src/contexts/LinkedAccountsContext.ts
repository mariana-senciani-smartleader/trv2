import { createContext } from 'react';

export type AccountRole = 'admin' | 'leader' | 'collaborator';

export interface LinkedAccount {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  company: { id: string; name: string };
  role: AccountRole;
}

export interface LinkedAccountsContextValue {
  accounts: LinkedAccount[];
  activeAccountId: string;
  activeAccount: LinkedAccount;
  otherAccounts: LinkedAccount[];
  switchAccount: (id: string) => Promise<void>;
  addAccount: (account: LinkedAccount) => void;
  removeAccount: (id: string) => void;
  isAdmin: boolean;
}

export const LinkedAccountsContext = createContext<LinkedAccountsContextValue>({
  accounts: [],
  activeAccountId: '',
  activeAccount: {} as LinkedAccount,
  otherAccounts: [],
  switchAccount: async () => {},
  addAccount: () => {},
  removeAccount: () => {},
  isAdmin: false,
});
