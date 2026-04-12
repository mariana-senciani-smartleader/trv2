import { useContext } from 'react';
import { LinkedAccountsContext } from '../contexts/LinkedAccountsContext';

export function useLinkedAccounts() {
  return useContext(LinkedAccountsContext);
}
