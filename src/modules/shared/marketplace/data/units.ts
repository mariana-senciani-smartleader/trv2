import type { PickupUnit } from '../types';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

/* Seed pickup units · 4 active + 1 inactive sharing CEP "01310-100" so the
   versioning scenario (re-register over an inactive CEP) is demonstrable. */
export const SEED_UNITS: PickupUnit[] = [
  {
    id: 'unit-matriz',
    name: 'Matriz · São Paulo',
    cep: '04538-133',
    street: 'Av. Brigadeiro Faria Lima',
    number: '1500',
    district: 'Pinheiros',
    city: 'São Paulo',
    state: 'SP',
    location: 'Av. Brigadeiro Faria Lima, 1500 · Pinheiros, SP',
    status: 'active',
    createdAt: now - 120 * DAY,
  },
  {
    id: 'unit-rio',
    name: 'Filial Rio de Janeiro',
    cep: '20040-002',
    street: 'Avenida Rio Branco',
    number: '156',
    district: 'Centro',
    city: 'Rio de Janeiro',
    state: 'RJ',
    location: 'Av. Rio Branco, 156 · Centro, RJ',
    status: 'active',
    createdAt: now - 90 * DAY,
  },
  {
    id: 'unit-bh',
    name: 'Filial Belo Horizonte',
    cep: '30130-100',
    street: 'Avenida Afonso Pena',
    number: '1212',
    district: 'Centro',
    city: 'Belo Horizonte',
    state: 'MG',
    location: 'Av. Afonso Pena, 1212 · Centro, BH',
    status: 'active',
    createdAt: now - 60 * DAY,
  },
  {
    id: 'unit-cwb',
    name: 'Filial Curitiba',
    cep: '80010-010',
    street: 'Rua XV de Novembro',
    number: '700',
    district: 'Centro',
    city: 'Curitiba',
    state: 'PR',
    location: 'R. XV de Novembro, 700 · Centro, Curitiba',
    status: 'active',
    createdAt: now - 30 * DAY,
  },
  {
    /* Inactive unit · shares CEP 01310-100 to exercise the versioning flow. */
    id: 'unit-paulista-legacy',
    name: 'Ponto Paulista (encerrado)',
    cep: '01310-100',
    street: 'Avenida Paulista',
    number: '900',
    district: 'Bela Vista',
    city: 'São Paulo',
    state: 'SP',
    location: 'Av. Paulista, 900 · Bela Vista, SP',
    status: 'inactive',
    createdAt: now - 200 * DAY,
  },
];
