import { useState, useMemo } from 'react';
import { BarChart3, ShoppingBag, Gamepad2, Sparkles, Plug, UserRoundSearch } from 'lucide-react';
import { Icon, ModuleHeader, SmartAppCard } from '@smartleader/ui';
import SmartAppDetail from './SmartAppDetail';
import { SMART_APPS } from './data';
import type { SmartAppProduct } from './data';
import styles from './styles/smartapps.module.css';

const FILTERS = [
  { label: 'Todos', value: 'all' },
  { label: 'Contratado', value: 'active' },
  { label: 'Disponíveis', value: 'inactive' },
];

const ICON_MAP: Record<string, React.ReactNode> = {
  pesquisas: <BarChart3 />,
  marketplace: <ShoppingBag />,
  jornada: <Gamepad2 />,
  sia: <Sparkles />,
  connector: <Plug />,
  rs: <UserRoundSearch />,
  /* Mesmo ícone do item Onboarding no SideMenu (config/navigation/admin.tsx). */
  smartboarding: <Icon name="heart-hand" variant="duo" />,
};

export default function SmartAppsModule() {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState<SmartAppProduct | null>(null);

  const filtered = useMemo(() => {
    let items = SMART_APPS;

    if (activeFilter === 'active') {
      items = items.filter((p) => p.plan === 'pro');
    } else if (activeFilter === 'inactive') {
      items = items.filter((p) => p.plan === 'basic');
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q),
      );
    }

    return items;
  }, [search, activeFilter]);

  if (selectedProduct) {
    return (
      <SmartAppDetail
        product={selectedProduct}
        icon={ICON_MAP[selectedProduct.iconName]}
        onBack={() => setSelectedProduct(null)}
      />
    );
  }

  return (
    <div>
      <ModuleHeader
        title="SmartApps"
        subtitle="Veja como turbinar sua experiência dentro da plataforma"
        searchPlaceholder="Buscar por apps"
        searchValue={search}
        onSearchChange={setSearch}
      />

      <div className={styles.body}>
        <div className={styles.filterRow}>
          <div className={styles.filterChips}>
            {FILTERS.map((filter) => (
              <button
                key={filter.value}
                className={`${styles.filterChip} ${activeFilter === filter.value ? styles.filterChipActive : ''}`}
                onClick={() => setActiveFilter(filter.value)}
                type="button"
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className={styles.grid}>
            {filtered.map((product, i) => (
              <SmartAppCard
                key={product.id}
                icon={ICON_MAP[product.iconName]}
                name={product.name}
                description={product.description}
                plan={product.plan}
                status={product.status}
                iconGradientFrom={product.iconGradientFrom}
                iconGradientTo={product.iconGradientTo}
                accentColor={product.accentColor}
                index={i}
                onClick={() => setSelectedProduct(product)}
              />
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>Nenhum smartapp encontrado</p>
            <p className={styles.emptySubtitle}>Tente ajustar sua busca ou filtros</p>
            <button
              className={styles.emptyAction}
              onClick={() => { setSearch(''); setActiveFilter('all'); }}
              type="button"
            >
              Limpar filtros
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
