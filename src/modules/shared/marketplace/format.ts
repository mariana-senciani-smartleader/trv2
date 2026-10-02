import type { Address, PickupUnit } from './types';

/** One-line address summary · "Rua X, 10 · Bairro · Cidade/UF". */
export function formatAddressLine(address: Address): string {
  const parts = [
    `${address.street}, ${address.number}`,
    address.district,
    `${address.city}/${address.state}`,
  ];
  return parts.filter(Boolean).join(' · ');
}

/** Human-readable location for a pickup unit, from structured fields or fallbacks. */
export function formatUnitLocation(unit: PickupUnit): string {
  if (unit.street) {
    const parts = [
      [unit.street, unit.number].filter(Boolean).join(', '),
      unit.district,
      [unit.city, unit.state].filter(Boolean).join('/'),
    ].filter(Boolean);
    if (parts.length > 0) return parts.join(' · ');
  }
  return unit.location ?? unit.description ?? 'Endereço não informado';
}
