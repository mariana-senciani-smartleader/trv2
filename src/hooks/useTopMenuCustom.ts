import { useContext } from 'react';
import { TopMenuCustomContext } from '../contexts/TopMenuCustomContext';

export function useTopMenuCustom() {
  return useContext(TopMenuCustomContext);
}
