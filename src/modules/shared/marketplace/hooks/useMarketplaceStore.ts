import { useSyncExternalStore } from 'react';
import * as store from '../store/marketplaceStore';
import type { Order, PickupUnit } from '../types';

/* React binding for the shared marketplace store. Returns the live snapshot
   plus stable action references and state-bound selectors. */
export function useMarketplaceStore() {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);

  return {
    units: state.units,
    addresses: state.addresses,
    orders: state.orders,

    addAddress: store.addAddress,
    updateAddress: store.updateAddress,
    setDefaultAddress: store.setDefaultAddress,
    removeAddress: store.removeAddress,

    createUnit: store.createUnit,
    updateUnit: store.updateUnit,
    deactivateUnit: store.deactivateUnit,
    redirectOrdersUnit: store.redirectOrdersUnit,

    addOrders: store.addOrders,
    cancelOrder: store.cancelOrder,

    activeUnits: (): PickupUnit[] => store.activeUnits(state),
    pendingPickupOrders: (unitId: string): Order[] => store.pendingPickupOrders(unitId, state),
    inactiveUnitByCep: (cep: string): PickupUnit | undefined => store.inactiveUnitByCep(cep, state),
    ordersUsingAddress: (addressId: string): Order[] => store.ordersUsingAddress(addressId, state),
  };
}
