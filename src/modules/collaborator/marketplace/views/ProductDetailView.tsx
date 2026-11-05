import { useState } from 'react';
import { ArrowLeft, Heart, Minus, Plus, Coins, Images } from 'lucide-react';
import { Button } from '@smartleader/ui';
import { useCart } from '../hooks/useCart';
import { useMarketplaceNav } from '../hooks/useMarketplaceNav';
import styles from './ProductDetailView.module.css';

interface ProductDetailViewProps {
  productId: string;
}

function formatDateTime(ts: number): string {
  return new Date(ts).toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
}

function formatPrice(value: number): string {
  return value.toFixed(2).replace('.', ',');
}

export default function ProductDetailView({ productId }: ProductDetailViewProps) {
  const { getProduct, addToCart, favorites, toggleFavorite } = useCart();
  const { closeProduct, goToCart } = useMarketplaceNav();
  const [quantity, setQuantity] = useState(0);
  const [added, setAdded] = useState(false);
  const [updatedAt] = useState(() => Date.now());

  const product = getProduct(productId);

  if (!product) {
    return (
      <div className={styles.notFound}>
        <p>Produto não encontrado.</p>
        <Button variant="secondary" onClick={closeProduct}>Voltar ao marketplace</Button>
      </div>
    );
  }

  const available = product.stock > 0;
  const isFavorite = favorites.includes(product.id);
  const total = quantity * product.priceCoins;

  function handleAddToCart() {
    if (quantity <= 0) return;
    for (let i = 0; i < quantity; i++) addToCart(product!.id);
    setAdded(true);
  }

  function handleRedeemNow() {
    if (quantity <= 0) return;
    for (let i = 0; i < quantity; i++) addToCart(product!.id);
    goToCart();
  }

  return (
    <div className={styles.view}>
      <button type="button" className={styles.back} onClick={closeProduct}>
        <ArrowLeft size={16} />
        Voltar para o marketplace
      </button>

      <div className={styles.content}>
        {/* Left: image */}
        <div className={styles.media}>
          <img className={styles.image} src={product.imageUrl} alt={product.name} />
          <button type="button" className={styles.photosBtn} aria-label="Mostrar todas as fotos">
            <Images size={16} />
            Mostrar todas as fotos
          </button>
        </div>

        {/* Right: info */}
        <div className={styles.info}>
          <div className={styles.titleRow}>
            <h1 className={styles.name}>{product.name}</h1>
            <button
              type="button"
              className={`${styles.favoriteBtn} ${isFavorite ? styles.favoriteBtnActive : ''}`}
              onClick={() => toggleFavorite(product.id)}
              aria-label={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
              aria-pressed={isFavorite}
            >
              <Heart size={22} fill={isFavorite ? 'currentColor' : 'none'} />
            </button>
          </div>

          <span className={styles.date}>Atualizado em {formatDateTime(updatedAt)}</span>

          <div className={styles.priceSection}>
            <span className={styles.priceLabel}>Resgate com EsquiCoin</span>
            <span className={styles.priceValue}>
              {formatPrice(product.priceCoins)}
              <Coins size={22} aria-hidden="true" className={styles.priceCoin} />
            </span>
          </div>

          <div className={styles.descriptionSection}>
            <h2 className={styles.descriptionHeading}>Descrição do prêmio</h2>
            <p className={styles.descriptionText}>{product.description}</p>
          </div>

          <div className={styles.quantitySection}>
            <span className={styles.quantityLabel}>Selecione a quantidade</span>
            <div className={styles.quantityRow}>
              <div className={styles.stepper}>
                <button
                  type="button"
                  className={styles.stepBtn}
                  onClick={() => setQuantity((q) => Math.max(0, q - 1))}
                  disabled={quantity <= 0}
                  aria-label="Diminuir quantidade"
                >
                  <Minus size={16} />
                </button>
                <span className={styles.qty}>{quantity}</span>
                <button
                  type="button"
                  className={styles.stepBtn}
                  onClick={() => setQuantity((q) => Math.min(product!.stock, q + 1))}
                  disabled={quantity >= product.stock}
                  aria-label="Aumentar quantidade"
                >
                  <Plus size={16} />
                </button>
              </div>
              <span className={styles.total}>
                Total: {formatPrice(total)}
                <Coins size={18} aria-hidden="true" className={styles.totalCoin} />
              </span>
            </div>
            <span className={styles.limitNote}>Limitação: 1 resgate por colaborador</span>
          </div>

          <div className={styles.actions}>
            {added ? (
              <Button variant="secondary" size="lg" disabled>
                Adicionado ao carrinho
              </Button>
            ) : (
              <Button variant="secondary" size="lg" onClick={handleAddToCart} disabled={!available || quantity <= 0}>
                Adicionar ao carrinho
              </Button>
            )}
            <Button variant="primary" size="lg" onClick={handleRedeemNow} disabled={!available || quantity <= 0}>
              Resgate agora
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
