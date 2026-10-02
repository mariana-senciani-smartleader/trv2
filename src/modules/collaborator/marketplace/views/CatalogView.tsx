import { useMemo, useState } from 'react';
import { Search, Star, ShoppingBag } from 'lucide-react';
import { Input, Select, Pagination, EmptyState } from '@smartleader/ui';
import { useCart } from '../hooks/useCart';
import { useMarketplaceNav } from '../hooks/useMarketplaceNav';
import ProductCard from '../components/ProductCard/ProductCard';
import type { Product } from '../data/types';
import styles from './CatalogView.module.css';

type SortOption = 'recent' | 'price-asc' | 'price-desc' | 'name';
type ModalityFilter = 'all' | 'frete' | 'retirada';

const PAGE_SIZE = 8;

const SORT_OPTIONS = [
  { value: 'recent', label: 'Recentes' },
  { value: 'price-asc', label: 'Menor preço' },
  { value: 'price-desc', label: 'Maior preço' },
  { value: 'name', label: 'Nome (A-Z)' },
];

const MODALITY_OPTIONS = [
  { value: 'all', label: 'Todos' },
  { value: 'frete', label: 'Frete' },
  { value: 'retirada', label: 'Retirada' },
];

function sortProducts(list: Product[], sort: SortOption): Product[] {
  const copy = [...list];
  switch (sort) {
    case 'price-asc':
      return copy.sort((a, b) => a.priceCoins - b.priceCoins);
    case 'price-desc':
      return copy.sort((a, b) => b.priceCoins - a.priceCoins);
    case 'name':
      return copy.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    default:
      return copy;
  }
}

interface CatalogViewProps {
  /** When true, only favorited products are shown (Favoritos tab). */
  favoritesOnly?: boolean;
}

export default function CatalogView({ favoritesOnly = false }: CatalogViewProps) {
  const { products, favorites, toggleFavorite } = useCart();
  const { openProduct } = useMarketplaceNav();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('recent');
  const [modality, setModality] = useState<ModalityFilter>('all');
  const [page, setPage] = useState(1);

  const featured = useMemo(
    () => products.filter((p) => p.featured && !favoritesOnly),
    [products, favoritesOnly],
  );

  const filtered = useMemo(() => {
    let list = products;
    if (favoritesOnly) list = list.filter((p) => favorites.includes(p.id));
    if (modality !== 'all') list = list.filter((p) => p.deliveryMode === modality);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q),
      );
    }
    return sortProducts(list, sort);
  }, [products, favorites, favoritesOnly, modality, search, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  if (favoritesOnly && favorites.length === 0) {
    return (
      <div className={styles.emptyWrap}>
        <EmptyState
          icon={<Star />}
          title="Nenhum favorito ainda"
          subtitle="Toque no coração de um produto no catálogo para salvá-lo aqui."
        />
      </div>
    );
  }

  return (
    <div className={styles.view}>
      {featured.length > 0 && (
        <section className={styles.featured}>
          <h2 className={styles.featuredTitle}>
            <Star size={18} aria-hidden="true" />
            Produtos em Destaque
          </h2>
          <div className={styles.featuredGrid}>
            {featured.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                favorite={favorites.includes(product.id)}
                onToggleFavorite={() => toggleFavorite(product.id)}
                onOpen={() => openProduct(product.id)}
              />
            ))}
          </div>
        </section>
      )}

      <section className={styles.catalog}>
        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <Input
              size="md"
              placeholder="Pesquisar produto"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              iconLeading={<Search size={18} />}
              aria-label="Pesquisar produto"
            />
          </div>
          <div className={styles.filters}>
            <Select
              id="marketplace-sort"
              options={SORT_OPTIONS}
              value={sort}
              onChange={(value) => setSort(value as SortOption)}
            />
            <Select
              id="marketplace-modality"
              options={MODALITY_OPTIONS}
              value={modality}
              onChange={(value) => {
                setModality(value as ModalityFilter);
                setPage(1);
              }}
            />
          </div>
          <span className={styles.count}>
            {filtered.length} {filtered.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
          </span>
        </div>

        {pageItems.length > 0 ? (
          <>
            <div className={styles.grid}>
              {pageItems.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  favorite={favorites.includes(product.id)}
                  onToggleFavorite={() => toggleFavorite(product.id)}
                  onOpen={() => openProduct(product.id)}
                />
              ))}
            </div>
            {totalPages > 1 && (
              <div className={styles.pagination}>
                <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
              </div>
            )}
          </>
        ) : (
          <div className={styles.emptyWrap}>
            <EmptyState
              icon={<ShoppingBag />}
              title="Nenhum produto encontrado"
              subtitle="Tente ajustar a busca ou os filtros."
              action={{ label: 'Limpar filtros', onClick: () => { setSearch(''); setModality('all'); setPage(1); } }}
            />
          </div>
        )}
      </section>
    </div>
  );
}
