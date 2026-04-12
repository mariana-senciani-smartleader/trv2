import { createContext, useState, useCallback, type ReactNode } from 'react';

type AccountRole = 'admin' | 'leader' | 'collaborator';

export interface LinkedAccount {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  company: { id: string; name: string };
  role: AccountRole;
}

interface LinkedAccountsContextValue {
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

const MOCK_ACCOUNTS: LinkedAccount[] = [
  {
    id: 'acc-1',
    name: 'Allan Mineiro',
    email: 'allan@smartleader.com.br',
    avatarUrl: '/assets/avatar-default.jpg',
    company: { id: 'comp-1', name: 'Smartleader' },
    role: 'admin',
  },
  {
    id: 'acc-2',
    name: 'Allan Mineiro',
    email: 'allan.lider@smartleader.com.br',
    avatarUrl: '/assets/avatar-default.jpg',
    company: { id: 'comp-1', name: 'Smartleader' },
    role: 'leader',
  },
  {
    id: 'acc-3',
    name: 'Allan Mineiro',
    email: 'allan@acme.com.br',
    avatarUrl: '/assets/avatar-default.jpg',
    company: { id: 'comp-2', name: 'Acme Corp' },
    role: 'admin',
  },
];

function getStoredActiveId(): string {
  try {
    const stored = localStorage.getItem('sl-active-account');
    if (stored) return stored;
  } catch { /* ignore */ }
  return MOCK_ACCOUNTS[0].id;
}

function getStoredAccounts(): LinkedAccount[] {
  try {
    const stored = localStorage.getItem('sl-linked-accounts');
    if (stored) {
      const parsed = JSON.parse(stored) as LinkedAccount[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch { /* ignore */ }
  return MOCK_ACCOUNTS;
}

export function LinkedAccountsProvider({ children }: { children: ReactNode }) {
  const [accounts, setAccounts] = useState<LinkedAccount[]>(getStoredAccounts);
  const [activeAccountId, setActiveAccountId] = useState<string>(getStoredActiveId);

  const persist = useCallback((accs: LinkedAccount[], activeId: string) => {
    try {
      localStorage.setItem('sl-linked-accounts', JSON.stringify(accs));
      localStorage.setItem('sl-active-account', activeId);
    } catch { /* ignore */ }
  }, []);

  const switchAccount = useCallback(async (id: string) => {
    setActiveAccountId(id);
    try {
      localStorage.setItem('sl-active-account', id);
    } catch { /* ignore */ }
  }, []);

  const addAccount = useCallback((account: LinkedAccount) => {
    setAccounts((prev) => {
      const next = [...prev, account];
      persist(next, activeAccountId);
      return next;
    });
  }, [activeAccountId, persist]);

  const removeAccount = useCallback((id: string) => {
    setAccounts((prev) => {
      const next = prev.filter((a) => a.id !== id);
      persist(next, activeAccountId);
      return next;
    });
  }, [activeAccountId, persist]);

  const activeAccount = accounts.find((a) => a.id === activeAccountId) ?? accounts[0];
  const otherAccounts = accounts.filter((a) => a.id !== activeAccountId);
  const isAdmin = activeAccount.role === 'admin';

  return (
    <LinkedAccountsContext.Provider value={{
      accounts,
      activeAccountId,
      activeAccount,
      otherAccounts,
      switchAccount,
      addAccount,
      removeAccount,
      isAdmin,
    }}>
      {children}
    </LinkedAccountsContext.Provider>
  );
}
