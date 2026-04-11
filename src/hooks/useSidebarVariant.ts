import { useContext } from 'react';
import { SidebarVariantContext } from '../contexts/SidebarVariantContext';

export function useSidebarVariant() {
  return useContext(SidebarVariantContext);
}
