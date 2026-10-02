import { createContext } from 'react';

/* Internal navigation of the marketplace module · the header tabs switch the
   active surface, and a selected product opens a detail drill-down on top of
   the active tab. Split obrigatório Context.ts + Provider.tsx + hook
   (ver .nutshell/conventions/contexts.md). */
export type MarketplaceTab = 'catalog' | 'favorites' | 'cart' | 'history' | 'addresses';

export interface MarketplaceNav {
  activeTab: MarketplaceTab;
  setActiveTab: (tab: MarketplaceTab) => void;
  /** Product opened in detail view · null when browsing a tab. */
  selectedProductId: string | null;
  openProduct: (id: string) => void;
  closeProduct: () => void;
  goToCart: () => void;
}

export const MarketplaceNavContext = createContext<MarketplaceNav | null>(null);
