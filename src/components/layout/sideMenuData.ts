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
