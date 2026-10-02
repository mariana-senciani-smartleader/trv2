import { useCallback, useState } from 'react';

/* Mocked CEP lookup · mimics the `cep-promise` contract so a future swap to the
   real package is a one-line change inside `lookupCep`. Covers the four DoD
   paths: valid, invalid format, not found, and total source unavailability.
   Reused across cart, collaborator profile and admin unit registration. */

export type CepStatus = 'success' | 'invalid-format' | 'not-found' | 'unavailable';

export interface CepAddress {
  street: string;
  district: string;
  city: string;
  state: string;
}

export interface CepResult {
  status: CepStatus;
  address?: CepAddress;
  message?: string;
}

/* Known CEPs resolve to a real-looking address. Two reserved CEPs simulate the
   degraded paths so the Gherkin scenarios are demonstrable in the prototype. */
const KNOWN_CEPS: Record<string, CepAddress> = {
  '01310100': { street: 'Avenida Paulista', district: 'Bela Vista', city: 'São Paulo', state: 'SP' },
  '20040002': { street: 'Avenida Rio Branco', district: 'Centro', city: 'Rio de Janeiro', state: 'RJ' },
  '30130100': { street: 'Avenida Afonso Pena', district: 'Centro', city: 'Belo Horizonte', state: 'MG' },
  '70150900': { street: 'Praça dos Três Poderes', district: 'Zona Cívico-Administrativa', city: 'Brasília', state: 'DF' },
  '80010010': { street: 'Rua XV de Novembro', district: 'Centro', city: 'Curitiba', state: 'PR' },
};

const NOT_FOUND_CEP = '00000000';
const UNAVAILABLE_CEP = '99999999';

const MESSAGES = {
  invalidFormat: 'CEP inválido',
  notFound: 'CEP não encontrado, verifique e tente novamente',
  unavailable: 'Não foi possível validar o CEP no momento, preencha o endereço manualmente',
} as const;

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/** Applies the "00000-000" mask to a raw CEP string. */
export function maskCep(value: string): string {
  const digits = onlyDigits(value).slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export async function lookupCep(rawCep: string): Promise<CepResult> {
  const digits = onlyDigits(rawCep);

  if (digits.length !== 8) {
    return { status: 'invalid-format', message: MESSAGES.invalidFormat };
  }

  /* Simulate network latency so the loading state is observable. */
  await new Promise((resolve) => setTimeout(resolve, 450));

  if (digits === UNAVAILABLE_CEP) {
    return { status: 'unavailable', message: MESSAGES.unavailable };
  }

  const address = KNOWN_CEPS[digits];
  if (digits === NOT_FOUND_CEP || !address) {
    return { status: 'not-found', message: MESSAGES.notFound };
  }

  return { status: 'success', address };
}

export interface UseCepLookup {
  lookup: (rawCep: string) => Promise<CepResult>;
  loading: boolean;
}

export function useCepLookup(): UseCepLookup {
  const [loading, setLoading] = useState(false);

  const lookup = useCallback(async (rawCep: string): Promise<CepResult> => {
    setLoading(true);
    try {
      return await lookupCep(rawCep);
    } finally {
      setLoading(false);
    }
  }, []);

  return { lookup, loading };
}
