import type { Address } from '../types';

/* Seed saved addresses · one marked default, so the profile list, default flag
   and removal scenarios are demonstrable out of the box. */
export const SEED_ADDRESSES: Address[] = [
  {
    id: 'addr-casa',
    label: 'Casa',
    cep: '01310-100',
    street: 'Avenida Paulista',
    number: '900',
    complement: 'Apto 42',
    district: 'Bela Vista',
    city: 'São Paulo',
    state: 'SP',
    saved: true,
    isDefault: true,
  },
  {
    id: 'addr-trabalho',
    label: 'Trabalho',
    cep: '04538-133',
    street: 'Avenida Brigadeiro Faria Lima',
    number: '3477',
    complement: '14º andar',
    district: 'Itaim Bibi',
    city: 'São Paulo',
    state: 'SP',
    saved: true,
    isDefault: false,
  },
];
