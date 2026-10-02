import { useContext } from 'react';
import { PdiFlowContext } from '../PdiFlowContext';

export function useFlow() {
  return useContext(PdiFlowContext);
}
