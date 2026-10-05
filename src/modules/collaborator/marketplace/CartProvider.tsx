import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { CartContext, type CartContextValue, type NewAddressDraft } from './CartContext';
import { PRODUCTS } from './data/products';
import { useMarketplaceStore } from '../../shared/marketplace/hooks/useMarketplaceStore';
import type { CartItem, CheckoutResult, Order, Product } from './data/types';

const INITIAL_BALANCE = 250;

let idCounter = 0;
function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

/** Group key · items share an order only with same modality + same address/unit. */
function groupKey(item: CartItem): string {
  if (item.unitId) return `retirada|${item.unitId}`;
  if (item.addressId) return `frete|${item.addressId}`;
  return `unassigned|${item.id}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const {
    addresses,
    units,
    orders,
    addAddress: storeAddAddress,
    addOrders,
    cancelOrder: storeCancelOrder,
  } = useMarketplaceStore();

  /* Only active units appear in the cart pickup selector (admin DoD). */
  const activeUnits = useMemo(() => units.filter((u) => u.status === 'active'), [units]);

  const [products, setProducts] = useState<Product[]>(() =>
    PRODUCTS.map((p) => ({ ...p })),
  );
  const [items, setItems] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const balanceCoins = INITIAL_BALANCE;

  const getProduct = useCallback(
    (productId: string) => products.find((p) => p.id === productId),
    [products],
  );

  const addToCart = useCallback((productId: string) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        return prev.map((i) =>
          i.id === existing.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      const item: CartItem = {
        id: nextId('item'),
        productId,
        quantity: 1,
        selected: true,
        addressId: null,
        unitId: null,
      };
      return [...prev, item];
    });
  }, []);

  const removeItem = useCallback((itemId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== itemId));
  }, []);

  const setItemSelected = useCallback((itemId: string, selected: boolean) => {
    setItems((prev) => prev.map((i) => (i.id === itemId ? { ...i, selected } : i)));
  }, []);

  const setItemQuantity = useCallback((itemId: string, quantity: number) => {
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, quantity: Math.max(1, quantity) } : i)),
    );
  }, []);

  const assignAddress = useCallback((itemId: string, addressId: string) => {
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, addressId, unitId: null } : i)),
    );
  }, []);

  const assignUnit = useCallback((itemId: string, unitId: string) => {
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, unitId, addressId: null } : i)),
    );
  }, []);

  const addAddress = useCallback(
    (draft: NewAddressDraft) => storeAddAddress(draft),
    [storeAddAddress],
  );

  const checkoutSelected = useCallback((): CheckoutResult => {
    const selected = items.filter((i) => i.selected);

    if (selected.length === 0) {
      return { ok: false, error: 'Selecione ao menos 1 item para finalizar.' };
    }

    const modalities = new Set(
      selected.map((i) => getProduct(i.productId)?.deliveryMode).filter(Boolean),
    );
    if (modalities.size > 1) {
      return {
        ok: false,
        error: 'Conflito de modalidades de entrega. Finalize itens de Frete e Retirada separadamente.',
      };
    }

    const missingFrete = selected.some(
      (i) => getProduct(i.productId)?.deliveryMode === 'frete' && !i.addressId,
    );
    if (missingFrete) {
      return { ok: false, error: 'Informe um endereço de entrega para todos os itens de Frete selecionados.' };
    }

    const missingRetirada = selected.some(
      (i) => getProduct(i.productId)?.deliveryMode === 'retirada' && !i.unitId,
    );
    if (missingRetirada) {
      return { ok: false, error: 'Selecione uma unidade de retirada para todos os itens de Retirada selecionados.' };
    }

    /* Group selected items by modality + address/unit · one order per group. */
    const groups = new Map<string, CartItem[]>();
    for (const item of selected) {
      const key = groupKey(item);
      const bucket = groups.get(key);
      if (bucket) bucket.push(item);
      else groups.set(key, [item]);
    }

    const newOrders: Order[] = [];
    for (const bucket of groups.values()) {
      const first = bucket[0];
      const product0 = getProduct(first.productId);
      if (!product0) continue;
      const deliveryMode = product0.deliveryMode;
      const address = first.addressId
        ? addresses.find((a) => a.id === first.addressId) ?? null
        : null;

      const lines = bucket.map((item) => {
        const product = getProduct(item.productId);
        return {
          productId: item.productId,
          productName: product?.name ?? item.productId,
          quantity: item.quantity,
          priceCoins: product?.priceCoins ?? 0,
        };
      });

      newOrders.push({
        id: nextId('order'),
        createdAt: Date.now(),
        deliveryMode,
        address: deliveryMode === 'frete' ? address : null,
        pickupUnitId: deliveryMode === 'retirada' ? first.unitId : null,
        lines,
        totalCoins: lines.reduce((sum, l) => sum + l.priceCoins * l.quantity, 0),
        status: 'confirmed',
      });
    }

    /* Reserve stock for every finalized line. */
    const reservedBy = new Map<string, number>();
    for (const order of newOrders) {
      for (const line of order.lines) {
        reservedBy.set(line.productId, (reservedBy.get(line.productId) ?? 0) + line.quantity);
      }
    }
    setProducts((prev) =>
      prev.map((p) => {
        const reserved = reservedBy.get(p.id);
        return reserved ? { ...p, stock: Math.max(0, p.stock - reserved) } : p;
      }),
    );

    const finalizedIds = new Set(selected.map((i) => i.id));
    setItems((prev) => prev.filter((i) => !finalizedIds.has(i.id)));
    addOrders(newOrders);

    /* Partial-checkout event log (DoD). */
    console.info('[marketplace] partial-checkout', {
      orderIds: newOrders.map((o) => o.id),
      itemCount: selected.length,
      groups: newOrders.length,
    });

    return { ok: true, orders: newOrders };
  }, [items, addresses, getProduct, addOrders]);

  const cancelOrder = useCallback(
    (orderId: string) => {
      const order = orders.find((o) => o.id === orderId);
      if (!order || order.status === 'cancelled') return;

      /* Revert the stock reservation · items become available again. */
      setProducts((prev) =>
        prev.map((p) => {
          const line = order.lines.find((l) => l.productId === p.id);
          return line ? { ...p, stock: p.stock + line.quantity } : p;
        }),
      );
      storeCancelOrder(orderId);
    },
    [orders, storeCancelOrder],
  );

  const toggleFavorite = useCallback((productId: string) => {
    setFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      products,
      items,
      addresses,
      units,
      activeUnits,
      orders,
      balanceCoins,
      favorites,
      getProduct,
      addToCart,
      removeItem,
      setItemSelected,
      setItemQuantity,
      assignAddress,
      assignUnit,
      addAddress,
      checkoutSelected,
      cancelOrder,
      toggleFavorite,
    }),
    [
      products,
      items,
      addresses,
      units,
      activeUnits,
      orders,
      balanceCoins,
      favorites,
      getProduct,
      addToCart,
      removeItem,
      setItemSelected,
      setItemQuantity,
      assignAddress,
      assignUnit,
      addAddress,
      checkoutSelected,
      cancelOrder,
      toggleFavorite,
    ],
  );

  return <CartContext value={value}>{children}</CartContext>;
}
