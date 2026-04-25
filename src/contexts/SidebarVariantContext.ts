import { createContext } from 'react';

export type SidebarVariant = 'classic' | 'modern';

export interface SidebarVariantContextValue {
  variant: SidebarVariant;
  setVariant: (v: SidebarVariant) => void;
  isModern: boolean;
  isCollapsed: boolean;
  toggleCollapsed: () => void;
  setCollapsed: (v: boolean) => void;
}

export const SidebarVariantContext = createContext<SidebarVariantContextValue>({
  variant: 'classic',
  setVariant: () => {},
  isModern: false,
  isCollapsed: false,
  toggleCollapsed: () => {},
  setCollapsed: () => {},
});
