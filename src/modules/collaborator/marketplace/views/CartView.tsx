import { useMemo, useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { EmptyState, Button } from '@smartleader/ui';
import { useCart } from '../hooks/useCart';
import { useMarketplaceNav } from '../hooks/useMarketplaceNav';
import CartItemRow from '../components/CartItemRow/CartItemRow';
import DeliveryGroup from '../components/DeliveryGroup/DeliveryGroup';
import CheckoutBar from '../components/CheckoutBar/CheckoutBar';
import AddressFormModal from '../components/AddressFormModal/AddressFormModal';
import OrderConfirmationModal from '../components/OrderConfirmationModal/OrderConfirmationModal';
import type { CartItem, DeliveryMode, Order } from '../data/types';
import styles from './CartView.module.css';

interface RenderGroup {
  key: string;
  modality: DeliveryMode;
  unassigned: boolean;
  title: string;
  subtitle?: string;
  items: CartItem[];
}

function groupKey(item: CartItem): string {
  if (item.unitId) return `retirada|${item.unitId}`;
  if (item.addressId) return `frete|${item.addressId}`;
  return `unassigned|${item.id}`;
}

export default function CartView() {
  const {
    items,
    getProduct,
    addresses,
    units,
    activeUnits,
    setItemSelected,
    setItemQuantity,
    removeItem,
    assignAddress,
    assignUnit,
    addAddress,
    checkoutSelected,
  } = useCart();
  const { setActiveTab } = useMarketplaceNav();

  const [error, setError] = useState<string | null>(null);
  const [addressTargetItemId, setAddressTargetItemId] = useState<string | null>(null);
  const [confirmationOrders, setConfirmationOrders] = useState<Order[]>([]);
  const [confirmationOpen, setConfirmationOpen] = useState(false);

  const groups = useMemo<RenderGroup[]>(() => {
    const map = new Map<string, RenderGroup>();
    /* Frete groups first, then retirada · keeps modalities visually separated. */
    const ordered = [...items].sort((a, b) => {
      const ma = getProduct(a.productId)?.deliveryMode ?? 'frete';
      const mb = getProduct(b.productId)?.deliveryMode ?? 'frete';
      if (ma === mb) return 0;
      return ma === 'frete' ? -1 : 1;
    });

    for (const item of ordered) {
      const product = getProduct(item.productId);
      if (!product) continue;
      const key = groupKey(item);
      const existing = map.get(key);
      if (existing) {
        existing.items.push(item);
        continue;
      }

      const modality = product.deliveryMode;
      let title: string;
      let subtitle: string | undefined;
      let unassigned = false;

      if (modality === 'frete') {
        const address = item.addressId ? addresses.find((a) => a.id === item.addressId) : undefined;
        if (address) {
          title = address.label;
          subtitle = `${address.street}, ${address.number} · ${address.district} · ${address.city}/${address.state}`;
        } else {
          title = 'Endereço não definido';
          unassigned = true;
        }
      } else {
        const unit = item.unitId ? units.find((u) => u.id === item.unitId) : undefined;
        if (unit) {
          title = unit.name;
          subtitle = unit.location;
        } else {
          title = 'Unidade não definida';
          unassigned = true;
        }
      }

      map.set(key, { key, modality, unassigned, title, subtitle, items: [item] });
    }

    return [...map.values()];
  }, [items, addresses, units, getProduct]);

  const selectedItems = items.filter((i) => i.selected);
  const selectedTotal = selectedItems.reduce((sum, item) => {
    const product = getProduct(item.productId);
    return sum + (product?.priceCoins ?? 0) * item.quantity;
  }, 0);

  function clearError() {
    if (error) setError(null);
  }

  function handleToggleAll(group: RenderGroup, selected: boolean) {
    clearError();
    group.items.forEach((item) => setItemSelected(item.id, selected));
  }

  function handleCheckout() {
    const result = checkoutSelected();
    if (result.ok) {
      setError(null);
      setConfirmationOrders(result.orders);
      setConfirmationOpen(true);
    } else {
      setError(result.error);
    }
  }

  function handleSaveAddress(draft: Parameters<typeof addAddress>[0]) {
    const created = addAddress(draft);
    if (addressTargetItemId) {
      assignAddress(addressTargetItemId, created.id);
      clearError();
    }
    setAddressTargetItemId(null);
  }

  if (items.length === 0) {
    /* Distingue "carrinho vazio ao navegar" de "acabou de finalizar uma compra".
       Após o checkout, confirmationOrders fica populado; como o CartView desmonta
       ao trocar de aba, esse sinal reseta sozinho ao sair/voltar. */
    const justPurchased = confirmationOrders.length > 0;
    return (
      <>
        <div className={styles.emptyWrap}>
          {justPurchased ? (
            <>
              <EmptyState
                icon={<ShoppingCart />}
                title="Seu carrinho está vazio"
                subtitle="Adicione produtos do catálogo para começar."
              />
              <div className={styles.emptyActions}>
                <Button variant="secondary" onClick={() => setActiveTab('catalog')}>
                  Explorar catálogo
                </Button>
                <Button variant="primary" onClick={() => setActiveTab('history')}>
                  Verificar histórico
                </Button>
              </div>
            </>
          ) : (
            <EmptyState
              icon={<ShoppingCart />}
              title="Seu carrinho está vazio"
              subtitle="Adicione produtos do catálogo para começar."
              action={{ label: 'Explorar catálogo', onClick: () => setActiveTab('catalog') }}
            />
          )}
        </div>

        <OrderConfirmationModal
          open={confirmationOpen}
          orders={confirmationOrders}
          units={units}
          onClose={() => setConfirmationOpen(false)}
          onGoToHistory={() => { setConfirmationOpen(false); setActiveTab('history'); }}
        />
      </>
    );
  }

  return (
    <div className={styles.view}>
      <p className={styles.hint}>
        Selecione os itens que deseja finalizar agora. Itens de Frete e Retirada
        devem ser finalizados separadamente. O restante do carrinho fica salvo.
      </p>

      <div className={styles.groups}>
        {groups.map((group) => {
          const allSelected = group.items.every((i) => i.selected);
          const someSelected = group.items.some((i) => i.selected);
          return (
            <DeliveryGroup
              key={group.key}
              modality={group.modality}
              unassigned={group.unassigned}
              title={group.title}
              subtitle={group.subtitle}
              allSelected={allSelected}
              someSelected={someSelected}
              onToggleAll={(selected) => handleToggleAll(group, selected)}
            >
              {group.items.map((item) => {
                const product = getProduct(item.productId);
                if (!product) return null;
                return (
                  <CartItemRow
                    key={item.id}
                    item={item}
                    product={product}
                    addresses={addresses}
                    units={activeUnits}
                    onSelect={(selected) => { clearError(); setItemSelected(item.id, selected); }}
                    onQuantity={(q) => setItemQuantity(item.id, q)}
                    onRemove={() => { clearError(); removeItem(item.id); }}
                    onAssignAddress={(addressId) => { clearError(); assignAddress(item.id, addressId); }}
                    onAssignUnit={(unitId) => { clearError(); assignUnit(item.id, unitId); }}
                    onAddAddress={() => setAddressTargetItemId(item.id)}
                  />
                );
              })}
            </DeliveryGroup>
          );
        })}
      </div>

      <CheckoutBar
        selectedCount={selectedItems.length}
        totalCoins={selectedTotal}
        error={error}
        onCheckout={handleCheckout}
      />

      <div className={styles.continue}>
        <Button variant="link-gray" onClick={() => setActiveTab('catalog')}>
          Continuar comprando
        </Button>
      </div>

      <AddressFormModal
        key={addressTargetItemId ?? 'new'}
        open={addressTargetItemId !== null}
        onClose={() => setAddressTargetItemId(null)}
        onSave={handleSaveAddress}
      />

      <OrderConfirmationModal
        open={confirmationOpen}
        orders={confirmationOrders}
        units={units}
        onClose={() => setConfirmationOpen(false)}
        onGoToHistory={() => { setConfirmationOpen(false); setActiveTab('history'); }}
      />
    </div>
  );
}
