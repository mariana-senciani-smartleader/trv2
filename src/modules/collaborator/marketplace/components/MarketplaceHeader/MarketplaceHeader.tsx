import { Coins } from 'lucide-react';
import { Avatar } from '@smartleader/ui';
import { useCart } from '../../hooks/useCart';
import { useMarketplaceNav } from '../../hooks/useMarketplaceNav';
import type { MarketplaceTab } from '../../MarketplaceNavContext';
import styles from './MarketplaceHeader.module.css';

interface TabConfig {
  id: MarketplaceTab;
  label: string;
}

const TABS: TabConfig[] = [
  { id: 'catalog', label: 'Catálogo' },
  { id: 'favorites', label: 'Favoritos' },
  { id: 'cart', label: 'Carrinho' },
  { id: 'history', label: 'Histórico' },
  { id: 'addresses', label: 'Endereços' },
];

function greetingForNow(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'bom dia';
  if (hour < 18) return 'boa tarde';
  return 'boa noite';
}

interface MarketplaceHeaderProps {
  userName: string;
}

export default function MarketplaceHeader({ userName }: MarketplaceHeaderProps) {
  const { activeTab, setActiveTab } = useMarketplaceNav();
  const { balanceCoins, items, favorites } = useCart();
  const firstName = userName.split(' ')[0];

  const badgeFor = (id: MarketplaceTab): number | null => {
    if (id === 'cart') return items.length || null;
    if (id === 'favorites') return favorites.length || null;
    return null;
  };

  return (
    <div className={styles.header}>
      <div className={styles.topRow}>
        <Avatar
          size="lg"
          src="/assets/images/smartapps/jornada/avatars/avatar-08.png"
          initials={firstName.slice(0, 2).toUpperCase()}
          alt={firstName}
        />
        <div className={styles.greeting}>
          <h1 className={styles.title}>
            Olá {firstName}, {greetingForNow()}!
          </h1>
          <p className={styles.subtitle}>
            Resgate recompensas do marketplace com seu saldo em EsquiCoin.
          </p>
          <div className={styles.balance}>
            <Coins size={16} aria-hidden="true" />
            <span>Saldo em EsquiCoin: <strong>{balanceCoins}</strong></span>
          </div>
        </div>
      </div>

      <div className={styles.tabs} role="tablist" aria-label="Seções do marketplace">
        {TABS.map((tab) => {
          const badge = badgeFor(tab.id);
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`${styles.tab} ${isActive ? styles.tabActive : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {badge !== null && <span className={styles.tabBadge}>{badge}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
