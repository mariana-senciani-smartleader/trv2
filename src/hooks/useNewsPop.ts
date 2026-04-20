import { useContext } from 'react';
import { NewsPopContext } from '../contexts/NewsPopContext';

export function useNewsPop() {
  return useContext(NewsPopContext);
}
