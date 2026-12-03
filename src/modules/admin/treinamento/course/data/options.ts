/**
 * Listas de apoio do editor · reaproveita os mocks que o Nutshell já tem
 * (turmas da Universidade, colaboradores do Smart Filter). Store mock ·
 * descarta no port.
 */
import { MOCK_COLABORADORES } from '../../../../../data/orgSegmentation';
import { loadOperations, type DemoClass } from '../../universidade/lib/studio/university-operations';
import type { Facilitator } from '../types';

/** Turmas da Universidade · mesma base da aba Turmas do admin. */
export function getClasses(): DemoClass[] {
  return loadOperations(new Date().toISOString().slice(0, 10)).classes;
}

function mockEmail(name: string): string {
  const [first = '', ...rest] = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .split(/\s+/);
  const last = rest[rest.length - 1] ?? '';
  return `${first}${last ? `.${last}` : ''}@empresa.com.br`;
}

/** Facilitadores internos · colaboradores do Smart Filter, com e-mail no perfil. */
export function getInternalFacilitators(): Facilitator[] {
  return MOCK_COLABORADORES.map((person) => ({
    id: person.id,
    name: person.name,
    email: mockEmail(person.name),
    kind: 'internal',
  }));
}
