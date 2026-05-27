import { useContext } from 'react';
import { MetasLeaderViewContext } from '../contexts/MetasLeaderViewContext';

export function useMetasLeaderView() {
  return useContext(MetasLeaderViewContext);
}
