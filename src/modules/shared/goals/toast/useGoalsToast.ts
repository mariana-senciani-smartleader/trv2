import { useContext } from 'react';
import { GoalsToastContext } from './GoalsToastContext';

export function useGoalsToast() {
  return useContext(GoalsToastContext);
}
