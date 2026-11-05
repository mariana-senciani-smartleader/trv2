import { useLinkedAccounts } from '../../../hooks/useLinkedAccounts';
import { CartProvider } from './CartProvider';
import { MarketplaceNavProvider } from './MarketplaceNavProvider';
import { useMarketplaceNav } from './hooks/useMarketplaceNav';
import MarketplaceHeader from './components/MarketplaceHeader/MarketplaceHeader';
import CatalogView from './views/CatalogView';
import ProductDetailView from './views/ProductDetailView';
import CartView from './views/CartView';
import OrderHistoryView from './views/OrderHistoryView';
import AddressManagementView from './views/AddressManagementView';
import styles from './marketplace.module.css';

function MarketplaceContent({ userName }: { userName: string }) {
  const { activeTab, selectedProductId } = useMarketplaceNav();

  let content: React.ReactNode;
  if (selectedProductId) {
    content = <ProductDetailView productId={selectedProductId} />;
  } else if (activeTab === 'favorites') {
    content = <CatalogView favoritesOnly />;
  } else if (activeTab === 'cart') {
    content = <CartView />;
  } else if (activeTab === 'history') {
    content = <OrderHistoryView />;
  } else if (activeTab === 'addresses') {
    content = <AddressManagementView />;
  } else {
    content = <CatalogView />;
  }

  return (
    <div className={styles.module}>
      <h1 className={styles.pageTitle}>Marketplace de prêmios</h1>
      <MarketplaceHeader userName={userName} />
      <div className={styles.content}>{content}</div>
    </div>
  );
}

export default function MarketplaceModule() {
  const { activeAccount } = useLinkedAccounts();

  return (
    <CartProvider>
      <MarketplaceNavProvider>
        <MarketplaceContent userName={activeAccount.name || 'Colaborador'} />
      </MarketplaceNavProvider>
    </CartProvider>
  );
}
