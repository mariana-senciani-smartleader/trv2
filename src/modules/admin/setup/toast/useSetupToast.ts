import { useContext } from 'react';
import { SetupToastContext } from './SetupToastContext';

export function useSetupToast() {
  return useContext(SetupToastContext);
}
