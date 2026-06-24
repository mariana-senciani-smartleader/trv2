import { useContext } from 'react';
import { CompanyDefaultsContext } from '../contexts/CompanyDefaultsContext';

export function useCompanyDefaults() {
  return useContext(CompanyDefaultsContext);
}
