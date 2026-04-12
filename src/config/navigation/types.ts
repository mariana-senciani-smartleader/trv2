import type { ReactNode } from 'react';

export interface SubMenuItem {
  id: string;
  label: string;
  badge?: string;
  children?: SubMenuItem[];
}

export interface NavItemData {
  id: string;
  label: string;
  icon: ReactNode;
  subMenu?: SubMenuItem[];
}

export interface NavigationConfig {
  mainNavItems: NavItemData[];
  footerNavItems: NavItemData[];
}

export const MIN_GAP_BEFORE_FOOTER = 25;
