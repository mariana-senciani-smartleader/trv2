import { useCallback, useMemo, useState, type ReactNode } from 'react';
import {
  MarketplaceNavContext,
  type MarketplaceNav,
  type MarketplaceTab,
} from './MarketplaceNavContext';

export function MarketplaceNavProvider({ children }: { children: ReactNode }) {
  const [activeTab, setActiveTabState] = useState<MarketplaceTab>('catalog');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  const setActiveTab = useCallback((tab: MarketplaceTab) => {
    setSelectedProductId(null);
    setActiveTabState(tab);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openProduct = useCallback((id: string) => {
    setSelectedProductId(id);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const closeProduct = useCallback(() => {
    setSelectedProductId(null);
  }, []);

  const goToCart = useCallback(() => {
    setSelectedProductId(null);
    setActiveTabState('cart');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const value = useMemo<MarketplaceNav>(
    () => ({ activeTab, setActiveTab, selectedProductId, openProduct, closeProduct, goToCart }),
    [activeTab, setActiveTab, selectedProductId, openProduct, closeProduct, goToCart],
  );

  return (
    <MarketplaceNavContext value={value}>{children}</MarketplaceNavContext>
  );
}
