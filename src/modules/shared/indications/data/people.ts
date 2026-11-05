/**
 * Pessoas do cliente (mock) · DESCARTA no port (vira `envolved-people` e os
 * dados do avaliado na API). A Julia é a usuária logada nas visões de
 * colaborador e de líder, como no fluxo de Avaliação Formal do PDI.
 */
import type { Person } from '../types';

const avatar = (img: number) => `https://i.pravatar.cc/160?img=${img}`;

export const ME_ID = 'p-julia';

/** Quem valida na visão do admin (o carimbo "Validado em … por …"). */
export const ADMIN_NAME = 'Patrícia Gomes';

export const PEOPLE: Person[] = [
  { id: ME_ID, name: 'Julia Roberts', jobRole: 'CEO', department: 'Administrativo', unit: 'Matriz · São Paulo', email: 'julia.roberts@acme.com.br', registration: '1037', avatarUrl: avatar(45), leaderId: null, admissionDate: '2015-03-02' },
  { id: 'p-angelina', name: 'Angelina Jolie', jobRole: 'Diretor de RH', department: 'Comercial', unit: 'Matriz · São Paulo', email: 'angelina.jolie@acme.com.br', registration: '1074', avatarUrl: avatar(47), leaderId: ME_ID, admissionDate: '2018-07-16' },
  { id: 'p-marcos', name: 'Marcos Lima', jobRole: 'Gerente Comercial', department: 'Comercial', unit: 'Filial Campinas', email: 'marcos.lima@acme.com.br', registration: '1111', avatarUrl: avatar(12), leaderId: ME_ID, admissionDate: '2019-02-11' },
  { id: 'p-fernanda', name: 'Fernanda Souza', jobRole: 'Gerente de Operações', department: 'Operações', unit: 'Filial Recife', email: 'fernanda.souza@acme.com.br', registration: '1148', avatarUrl: avatar(32), leaderId: ME_ID, admissionDate: '2020-05-04' },
  { id: 'p-ricardo', name: 'Ricardo Alves', jobRole: 'Diretor Financeiro', department: 'Financeiro', unit: 'Matriz · São Paulo', email: 'ricardo.alves@acme.com.br', registration: '1185', avatarUrl: avatar(13), leaderId: ME_ID, admissionDate: '2017-09-18' },
  { id: 'p-bruno', name: 'Bruno Carvalho', jobRole: 'Analista Comercial', department: 'Comercial', unit: 'Filial Campinas', email: 'bruno.carvalho@acme.com.br', registration: '1222', avatarUrl: avatar(14), leaderId: 'p-marcos', admissionDate: '2022-01-10' },
  { id: 'p-carla', name: 'Carla Mendes', jobRole: 'Coordenadora de RH', department: 'Recursos Humanos', unit: 'Matriz · São Paulo', email: 'carla.mendes@acme.com.br', registration: '1259', avatarUrl: avatar(44), leaderId: 'p-angelina', admissionDate: '2021-03-22' },
  { id: 'p-diego', name: 'Diego Ferreira', jobRole: 'Analista de Operações', department: 'Operações', unit: 'Filial Recife', email: 'diego.ferreira@acme.com.br', registration: '1296', avatarUrl: avatar(15), leaderId: 'p-fernanda', admissionDate: '2023-06-05' },
  { id: 'p-eduarda', name: 'Eduarda Rocha', jobRole: 'Analista Financeira', department: 'Financeiro', unit: 'Matriz · São Paulo', email: 'eduarda.rocha@acme.com.br', registration: '1333', avatarUrl: avatar(48), leaderId: 'p-ricardo', admissionDate: '2021-11-08' },
  { id: 'p-gabriel', name: 'Gabriel Nunes', jobRole: 'Executivo de Contas', department: 'Comercial', unit: 'Filial Campinas', email: 'gabriel.nunes@acme.com.br', registration: '1370', avatarUrl: avatar(51), leaderId: 'p-marcos', admissionDate: '2024-08-19' },
  { id: 'p-helena', name: 'Helena Costa', jobRole: 'Analista de RH', department: 'Recursos Humanos', unit: 'Filial Porto Alegre', email: 'helena.costa@acme.com.br', registration: '1407', avatarUrl: avatar(49), leaderId: 'p-angelina', admissionDate: '2025-02-03' },
  { id: 'p-igor', name: 'Igor Martins', jobRole: 'Supervisor de Operações', department: 'Operações', unit: 'Filial Recife', email: 'igor.martins@acme.com.br', registration: '1444', avatarUrl: avatar(52), leaderId: 'p-fernanda', admissionDate: '2019-10-14' },
  { id: 'p-lucas', name: 'Lucas Pereira', jobRole: 'Controller', department: 'Financeiro', unit: 'Matriz · São Paulo', email: 'lucas.pereira@acme.com.br', registration: '1481', avatarUrl: avatar(53), leaderId: 'p-ricardo', admissionDate: '2018-04-09' },
  { id: 'p-mariana', name: 'Mariana Ribeiro', jobRole: 'Coordenadora Comercial', department: 'Comercial', unit: 'Filial Campinas', email: 'mariana.ribeiro@acme.com.br', registration: '1518', avatarUrl: avatar(20), leaderId: 'p-marcos', admissionDate: '2020-09-28' },
  { id: 'p-natalia', name: 'Natália Barbosa', jobRole: 'Analista de Marketing', department: 'Marketing', unit: 'Matriz · São Paulo', email: 'natalia.barbosa@acme.com.br', registration: '1555', avatarUrl: avatar(25), leaderId: 'p-angelina', admissionDate: '2026-07-01' },
  { id: 'p-otavio', name: 'Otávio Dias', jobRole: 'Analista de Dados', department: 'Tecnologia', unit: 'Filial Porto Alegre', email: 'otavio.dias@acme.com.br', registration: '1592', avatarUrl: avatar(54), leaderId: 'p-ricardo', admissionDate: '2022-06-13' },
  { id: 'p-pedro', name: 'Pedro Henrique', jobRole: 'Gerente de Tecnologia', department: 'Tecnologia', unit: 'Matriz · São Paulo', email: 'pedro.henrique@acme.com.br', registration: '1629', avatarUrl: avatar(57), leaderId: 'p-ricardo', admissionDate: '2016-01-25' },
  { id: 'p-renata', name: 'Renata Lopes', jobRole: 'Assistente Administrativa', department: 'Administrativo', unit: 'Filial Recife', email: 'renata.lopes@acme.com.br', registration: '1666', avatarUrl: avatar(26), leaderId: 'p-fernanda', admissionDate: '2026-09-01' },
  { id: 'p-sergio', name: 'Sérgio Araújo', jobRole: 'Analista de Compras', department: 'Suprimentos', unit: 'Filial Recife', email: 'sergio.araujo@acme.com.br', registration: '1703', leaderId: 'p-fernanda', admissionDate: '2023-03-27' },
  { id: 'p-tatiane', name: 'Tatiane Freitas', jobRole: 'Analista Contábil', department: 'Financeiro', unit: 'Filial Porto Alegre', email: 'tatiane.freitas@acme.com.br', registration: '1740', leaderId: 'p-ricardo', admissionDate: '2024-01-15' },
  /* Homônimos do print do card 86abjq1m4 · só unidade, área e cargo diferenciam. */
  { id: 'p-felipe-sp', name: 'Felipe de Medeiros Santos', jobRole: 'Executivo de Contas', department: 'Comercial', unit: 'Matriz · São Paulo', email: 'felipe.santos@acme.com.br', registration: '2214', avatarUrl: avatar(59), leaderId: 'p-marcos', admissionDate: '2021-08-02' },
  { id: 'p-felipe-rec', name: 'Felipe de Medeiros Silva', jobRole: 'Analista de Operações', department: 'Operações', unit: 'Filial Recife', email: 'felipe.silva@acme.com.br', registration: '3087', avatarUrl: avatar(60), leaderId: 'p-fernanda', admissionDate: '2022-11-21' },
  { id: 'p-acacio', name: 'Acácio de Camargo Prado', jobRole: 'Coordenador de Logística', department: 'Suprimentos', unit: 'Filial Porto Alegre', email: 'acacio.prado@acme.com.br', registration: '1876', avatarUrl: avatar(61), leaderId: 'p-fernanda', admissionDate: '2019-05-13' },
];

const BY_ID = new Map(PEOPLE.map((person) => [person.id, person]));

export function findPerson(id: string): Person | undefined {
  return BY_ID.get(id);
}
