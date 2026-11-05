import { useContext } from 'react';
import { MarketplaceNavContext, type MarketplaceNav } from '../MarketplaceNavContext';

export function useMarketplaceNav(): MarketplaceNav {
  const ctx = useContext(MarketplaceNavContext);
  if (!ctx) {
    throw new Error(
      'useMarketplaceNav deve ser usado dentro de MarketplaceNavProvider',
    );
  }
  return ctx;
}
