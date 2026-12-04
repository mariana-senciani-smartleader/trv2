import type { ReactNode } from 'react';

export interface SubMenuItem {
  id: string;
  label: string;
  badge?: string;
  children?: SubMenuItem[];
  /** Visível, apagado e sem ação · ver `TRAINING_DEMO_LOCK`. */
  disabled?: boolean;
}

export interface NavItemData {
  id: string;
  label: string;
  icon: ReactNode;
  subMenu?: SubMenuItem[];
  disabled?: boolean;
}

export interface NavigationConfig {
  mainNavItems: NavItemData[];
  footerNavItems: NavItemData[];
}

export const MIN_GAP_BEFORE_FOOTER = 25;
