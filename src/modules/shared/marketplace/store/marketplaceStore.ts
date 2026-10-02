import type {
  Address,
  NewAddressDraft,
  NewUnitDraft,
  Order,
  PickupUnit,
} from '../types';
import { SEED_UNITS } from '../data/units';
import { SEED_ADDRESSES } from '../data/addresses';
import { SEED_ORDERS } from '../data/orders';

/* Shared in-memory marketplace store · singleton consumed via useSyncExternalStore.
   Holds the cross-profile domain (units + addresses + orders) so admin changes
   reflect live in the collaborator cart. Cart-only state (items, favorites,
   stock) stays local in CartProvider. Every mutation logs an event (DoD). */

export interface MarketplaceState {
  units: PickupUnit[];
  addresses: Address[];
  orders: Order[];
}

type Listener = () => void;

let state: MarketplaceState = {
  units: SEED_UNITS,
  addresses: SEED_ADDRESSES,
  orders: SEED_ORDERS,
};

const listeners = new Set<Listener>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

function setState(updater: (prev: MarketplaceState) => MarketplaceState): void {
  state = updater(state);
  emit();
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot(): MarketplaceState {
  return state;
}

let seq = 0;
function nextId(prefix: string): string {
  seq += 1;
  return `${prefix}-${Date.now().toString(36)}-${seq}`;
}

/* --- Addresses --- */

export function addAddress(draft: NewAddressDraft): Address {
  const address: Address = { ...draft, id: nextId('addr') };
  setState((prev) => {
    const addresses = [...prev.addresses, address];
    return {
      ...prev,
      addresses: address.isDefault
        ? addresses.map((a) => (a.id === address.id ? a : { ...a, isDefault: false }))
        : addresses,
    };
  });
  console.info('[marketplace] address-added', { id: address.id });
  return address;
}

export function updateAddress(id: string, patch: Partial<NewAddressDraft>): void {
  setState((prev) => {
    const addresses = prev.addresses.map((a) => (a.id === id ? { ...a, ...patch } : a));
    return {
      ...prev,
      addresses: patch.isDefault
        ? addresses.map((a) => (a.id === id ? a : { ...a, isDefault: false }))
        : addresses,
    };
  });
  console.info('[marketplace] address-updated', { id });
}

export function setDefaultAddress(id: string): void {
  setState((prev) => ({
    ...prev,
    addresses: prev.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
  }));
  console.info('[marketplace] address-default-set', { id });
}

export function removeAddress(id: string): void {
  setState((prev) => ({ ...prev, addresses: prev.addresses.filter((a) => a.id !== id) }));
  console.info('[marketplace] address-removed', { id });
}

/* --- Units --- */

export function createUnit(draft: NewUnitDraft): PickupUnit {
  const unit: PickupUnit = {
    ...draft,
    id: nextId('unit'),
    createdAt: Date.now(),
    status: draft.status ?? 'active',
  };
  /* Versioning · always a new record, even when the CEP matches an inactive
     unit. The previous (inactive) record is preserved for audit. */
  setState((prev) => ({ ...prev, units: [unit, ...prev.units] }));
  console.info('[marketplace] unit-created', { id: unit.id, cep: unit.cep });
  return unit;
}

export function updateUnit(id: string, patch: Partial<NewUnitDraft>): void {
  setState((prev) => ({
    ...prev,
    units: prev.units.map((u) => (u.id === id ? { ...u, ...patch } : u)),
  }));
  console.info('[marketplace] unit-updated', { id });
}

export function deactivateUnit(id: string): void {
  setState((prev) => ({
    ...prev,
    units: prev.units.map((u) => (u.id === id ? { ...u, status: 'inactive' } : u)),
  }));
  console.info('[marketplace] unit-deactivated', { id });
}

export function redirectOrdersUnit(orderIds: string[], destUnitId: string): void {
  const ids = new Set(orderIds);
  setState((prev) => ({
    ...prev,
    orders: prev.orders.map((o) => (ids.has(o.id) ? { ...o, pickupUnitId: destUnitId } : o)),
  }));
  console.info('[marketplace] orders-redirected', { orderIds, destUnitId });
}

/* --- Orders --- */

export function addOrders(orders: Order[]): void {
  setState((prev) => ({ ...prev, orders: [...orders, ...prev.orders] }));
}

export function cancelOrder(id: string): void {
  setState((prev) => ({
    ...prev,
    orders: prev.orders.map((o) => (o.id === id ? { ...o, status: 'cancelled' } : o)),
  }));
  console.info('[marketplace] order-cancelled', { id });
}

/* --- Selectors --- */

export function activeUnits(s: MarketplaceState = state): PickupUnit[] {
  return s.units.filter((u) => u.status === 'active');
}

export function pendingPickupOrders(unitId: string, s: MarketplaceState = state): Order[] {
  return s.orders.filter(
    (o) => o.deliveryMode === 'retirada' && o.pickupUnitId === unitId && o.status === 'confirmed',
  );
}

export function inactiveUnitByCep(cep: string, s: MarketplaceState = state): PickupUnit | undefined {
  const target = cep.replace(/\D/g, '');
  return s.units.find((u) => u.status === 'inactive' && (u.cep ?? '').replace(/\D/g, '') === target);
}

export function ordersUsingAddress(addressId: string, s: MarketplaceState = state): Order[] {
  return s.orders.filter((o) => o.address?.id === addressId && o.status === 'confirmed');
}
