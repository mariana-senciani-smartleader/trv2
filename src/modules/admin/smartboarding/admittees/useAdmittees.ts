import { useContext } from 'react';
import { AdmitteesContext } from './AdmitteesContext';

export function useAdmittees() {
  return useContext(AdmitteesContext);
}
