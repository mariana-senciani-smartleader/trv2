import { Heart, Package, Truck, Coins } from 'lucide-react';
import type { Product } from '../../data/types';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
  favorite: boolean;
  onToggleFavorite: () => void;
  onOpen: () => void;
}

export default function ProductCard({
  product,
  favorite,
  onToggleFavorite,
  onOpen,
}: ProductCardProps) {
  const available = product.stock > 0;

  return (
    <button type="button" className={styles.card} onClick={onOpen} aria-label={`Ver detalhes de ${product.name}`}>
      <div className={styles.media}>
        <img className={styles.image} src={product.imageUrl} alt="" />
        <button
          type="button"
          className={`${styles.favorite} ${favorite ? styles.favoriteActive : ''}`}
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(); }}
          aria-label={favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          aria-pressed={favorite}
        >
          <Heart size={18} fill={favorite ? 'currentColor' : 'none'} />
        </button>
        <span className={styles.modality}>
          {product.deliveryMode === 'frete' ? <Truck size={12} /> : <Package size={12} />}
          {product.deliveryMode === 'frete' ? 'Frete' : 'Retirada'}
        </span>
      </div>

      <div className={styles.body}>
        <h3 className={styles.name}>{product.name}</h3>
        <div className={styles.priceRow}>
          <span className={styles.price}>
            <Coins size={14} aria-hidden="true" />
            EsquiCoin {product.priceCoins}
          </span>
          <span className={styles.stock}>restam {product.stock}</span>
        </div>
        <div className={styles.footer}>
          <span className={styles.link} aria-hidden="true">Saiba mais</span>
          <span className={`${styles.availability} ${available ? styles.available : styles.unavailable}`}>
            {available ? 'Disponível' : 'Indisponível'}
          </span>
        </div>
      </div>
    </button>
  );
}
