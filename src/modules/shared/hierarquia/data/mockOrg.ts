import type { OrgNode, Persona, Viewer } from '../types';

/* Mock "server" org chart. Holds the full record for every node · the client
   only ever receives redacted DTOs produced by lib/visibility.ts.

   Edge cases baked in:
   · CEO is the single root (managerId null, isCeo true).
   · A terminated node exists to prove it is filtered out of the tree.
   · Vacant positions simply do not exist as nodes (nothing to filter). */

interface NodeSeed {
  id: string;
  name: string;
  managerId: string | null;
  isCeo?: boolean;
  terminated?: boolean;
  role: string;
  level: string;
  area: string;
  unit: string;
  board: string;
  regional: string;
  cell: string;
  shift: string;
  coLeaders?: string[];
  admission: string;
  email: string;
  phone: string;
  leadsPeople: boolean;
  registration: string;
  metrics: { goals: number; competencies: number; average: number };
  sensitive: { document: string; birthDate: string; maritalStatus: string; education: string };
  avatarUrl?: string;
}

function build(seed: NodeSeed, directLeaderName: string | null): OrgNode {
  return {
    id: seed.id,
    name: seed.name,
    /* Simulated profile photos live in public/assets/profiles · filenames
       match the node id (profile-<id>.png). Terminated nodes keep initials. */
    avatarUrl: seed.avatarUrl ?? (seed.terminated ? undefined : `/assets/profiles/profile-${seed.id}.png`),
    managerId: seed.managerId,
    isCeo: seed.isCeo ?? false,
    terminated: seed.terminated ?? false,
    basics: {
      email: seed.email,
      phone: seed.phone,
      role: seed.role,
      level: seed.level,
      area: seed.area,
      directLeaderName,
      leadsPeople: seed.leadsPeople,
    },
    complementary: {
      unit: seed.unit,
      board: seed.board,
      regional: seed.regional,
      cell: seed.cell,
      shift: seed.shift,
      coLeaders: seed.coLeaders ?? [],
      admission: seed.admission,
    },
    operational: {
      registration: seed.registration,
      customFields: [
        { label: 'Centro de custo', value: seed.cell },
        { label: 'Regime', value: 'CLT' },
      ],
    },
    sensitive: seed.sensitive,
    metrics: seed.metrics,
  };
}

const SEEDS: NodeSeed[] = [
  {
    id: 'ceo', name: 'Vito Corleone', managerId: null, isCeo: true,
    role: 'Presidente', level: 'C-Level', area: 'Administração', unit: 'Matriz · São Paulo',
    board: 'Presidência', regional: 'Sudeste', cell: 'Diretoria Geral', shift: 'Comercial',
    admission: '2009-03-02', email: 'vito.corleone@empresa.com', phone: '+55 11 90000-0001',
    leadsPeople: true, registration: '000001',
    metrics: { goals: 0, competencies: 0, average: 0 },
    sensitive: { document: '***.***.***-01', birthDate: '1954-04-07', maritalStatus: 'Casado', education: 'Pós-graduação' },
  },
  {
    id: 'dir-admin', name: 'Michael Scott', managerId: 'ceo',
    role: 'Diretor de Administração', level: 'Diretoria', area: 'Administração', unit: 'São Paulo · Morumbi',
    board: 'Administrativa', regional: 'Sudeste', cell: 'Administração III', shift: 'Comercial',
    coLeaders: ['Holly Flax'], admission: '2012-08-15', email: 'michael.scott@empresa.com',
    phone: '+55 11 90000-0002', leadsPeople: true, registration: '000045',
    metrics: { goals: 78, competencies: 82, average: 80 },
    sensitive: { document: '***.***.***-02', birthDate: '1975-03-15', maritalStatus: 'Casado', education: 'MBA' },
  },
  {
    id: 'mgr-fin', name: 'Daenerys Targaryen', managerId: 'dir-admin',
    role: 'Gerente Financeiro', level: 'Gerência', area: 'Financeiro', unit: 'São Paulo · Morumbi',
    board: 'Administrativa', regional: 'Sudeste', cell: 'Finanças', shift: 'Comercial',
    coLeaders: ['Tyrion Lannister'], admission: '2016-01-11', email: 'daenerys.t@empresa.com',
    phone: '+55 11 90000-0003', leadsPeople: true, registration: '001203',
    metrics: { goals: 96, competencies: 91, average: 93 },
    sensitive: { document: '***.***.***-03', birthDate: '1986-11-22', maritalStatus: 'Solteira', education: 'Mestrado' },
  },
  {
    id: 'collab-ana', name: 'Ana Beltrão', managerId: 'mgr-fin',
    role: 'Analista Financeiro Pleno', level: 'Pleno', area: 'Financeiro', unit: 'São Paulo · Morumbi',
    board: 'Administrativa', regional: 'Sudeste', cell: 'Finanças', shift: 'Comercial',
    admission: '2021-02-01', email: 'ana.beltrao@empresa.com', phone: '+55 11 90000-0010',
    leadsPeople: false, registration: '004510',
    metrics: { goals: 88, competencies: 84, average: 86 },
    sensitive: { document: '***.***.***-10', birthDate: '1994-06-30', maritalStatus: 'Solteira', education: 'Graduação' },
  },
  {
    id: 'collab-bruno', name: 'Bruno Carvalho', managerId: 'mgr-fin',
    role: 'Analista Financeiro Júnior', level: 'Júnior', area: 'Financeiro', unit: 'São Paulo · Morumbi',
    board: 'Administrativa', regional: 'Sudeste', cell: 'Finanças', shift: 'Comercial',
    admission: '2022-09-12', email: 'bruno.carvalho@empresa.com', phone: '+55 11 90000-0011',
    leadsPeople: false, registration: '004788',
    metrics: { goals: 72, competencies: 79, average: 75 },
    sensitive: { document: '***.***.***-11', birthDate: '1998-01-14', maritalStatus: 'Solteiro', education: 'Graduação' },
  },
  {
    id: 'collab-carla', name: 'Carla Dias', managerId: 'mgr-fin',
    role: 'Analista de Controladoria', level: 'Pleno', area: 'Financeiro', unit: 'São Paulo · Morumbi',
    board: 'Administrativa', regional: 'Sudeste', cell: 'Controladoria', shift: 'Comercial',
    admission: '2020-05-04', email: 'carla.dias@empresa.com', phone: '+55 11 90000-0012',
    leadsPeople: false, registration: '003901',
    metrics: { goals: 91, competencies: 88, average: 90 },
    sensitive: { document: '***.***.***-12', birthDate: '1992-09-09', maritalStatus: 'Casada', education: 'Pós-graduação' },
  },
  {
    id: 'collab-old', name: 'Diego Antigo', managerId: 'mgr-fin', terminated: true,
    role: 'Analista Financeiro', level: 'Pleno', area: 'Financeiro', unit: 'São Paulo · Morumbi',
    board: 'Administrativa', regional: 'Sudeste', cell: 'Finanças', shift: 'Comercial',
    admission: '2019-03-01', email: 'diego.antigo@empresa.com', phone: '+55 11 90000-0013',
    leadsPeople: false, registration: '003120',
    metrics: { goals: 0, competencies: 0, average: 0 },
    sensitive: { document: '***.***.***-13', birthDate: '1990-02-02', maritalStatus: 'Solteiro', education: 'Graduação' },
  },
  {
    id: 'dir-ops', name: 'Darth Sidious', managerId: 'ceo',
    role: 'Diretor de Operações', level: 'Diretoria', area: 'Operações', unit: 'Joanesburgo · Joubert Park',
    board: 'Operações', regional: 'Internacional', cell: 'Ordem Jedi', shift: 'Comercial',
    admission: '2010-10-10', email: 'd.sidious@empresa.com', phone: '+55 11 90000-0004',
    leadsPeople: true, registration: '000067',
    metrics: { goals: 64, competencies: 70, average: 67 },
    sensitive: { document: '***.***.***-04', birthDate: '1968-12-01', maritalStatus: 'Casado', education: 'Doutorado' },
  },
  {
    id: 'mgr-ops', name: 'Yoda Mestre', managerId: 'dir-ops',
    role: 'Gerente de Operações', level: 'Gerência', area: 'Operações', unit: 'Joanesburgo · Joubert Park',
    board: 'Operações', regional: 'Internacional', cell: 'Conselho Jedi', shift: 'Comercial',
    admission: '2013-04-20', email: 'yoda@empresa.com', phone: '+55 11 90000-0005',
    leadsPeople: true, registration: '000891',
    metrics: { goals: 80, competencies: 95, average: 88 },
    sensitive: { document: '***.***.***-05', birthDate: '1945-05-21', maritalStatus: 'Solteiro', education: 'Mestrado' },
  },
  {
    id: 'ops-1', name: 'Luke Andrade', managerId: 'mgr-ops',
    role: 'Coordenador de Operações', level: 'Coordenação', area: 'Operações', unit: 'Joanesburgo · Joubert Park',
    board: 'Operações', regional: 'Internacional', cell: 'Operações Campo', shift: 'Noturno',
    admission: '2018-07-07', email: 'luke.andrade@empresa.com', phone: '+55 11 90000-0006',
    leadsPeople: true, registration: '002233',
    metrics: { goals: 74, competencies: 77, average: 75 },
    sensitive: { document: '***.***.***-06', birthDate: '1991-08-19', maritalStatus: 'Solteiro', education: 'Graduação' },
  },
  {
    id: 'ops-2', name: 'Leia Moraes', managerId: 'mgr-ops',
    role: 'Analista de Operações', level: 'Pleno', area: 'Operações', unit: 'Joanesburgo · Joubert Park',
    board: 'Operações', regional: 'Internacional', cell: 'Operações Campo', shift: 'Comercial',
    admission: '2019-11-25', email: 'leia.moraes@empresa.com', phone: '+55 11 90000-0007',
    leadsPeople: false, registration: '002901',
    metrics: { goals: 83, competencies: 81, average: 82 },
    sensitive: { document: '***.***.***-07', birthDate: '1995-04-10', maritalStatus: 'Casada', education: 'Graduação' },
  },
  {
    id: 'dir-hr', name: 'Bruce Willis', managerId: 'ceo',
    role: 'Diretor de Capital Humano', level: 'Diretoria', area: 'Capital Humano', unit: 'Londres · West Gate',
    board: 'Capital Humano', regional: 'Internacional', cell: 'Gente e Gestão', shift: 'Comercial',
    admission: '2011-06-30', email: 'bruce.willis@empresa.com', phone: '+55 11 90000-0008',
    leadsPeople: true, registration: '000052',
    metrics: { goals: 70, competencies: 73, average: 71 },
    sensitive: { document: '***.***.***-08', birthDate: '1955-03-19', maritalStatus: 'Divorciado', education: 'MBA' },
  },
  {
    id: 'hr-1', name: 'Rick Sanchez', managerId: 'dir-hr',
    role: 'Coordenador de RH', level: 'Coordenação', area: 'Capital Humano', unit: 'Tóquio · Shibodome',
    board: 'Capital Humano', regional: 'Internacional', cell: 'Recrutamento', shift: 'Comercial',
    admission: '2017-02-14', email: 'rick.sanchez@empresa.com', phone: '+55 11 90000-0009',
    leadsPeople: true, registration: '001540',
    metrics: { goals: 60, competencies: 66, average: 63 },
    sensitive: { document: '***.***.***-09', birthDate: '1970-07-07', maritalStatus: 'Divorciado', education: 'Doutorado' },
  },
];

const SEED_BY_ID = new Map(SEEDS.map((s) => [s.id, s]));

function leaderNameOf(seed: NodeSeed): string | null {
  if (!seed.managerId) return null;
  return SEED_BY_ID.get(seed.managerId)?.name ?? null;
}

const ALL_NODES: OrgNode[] = SEEDS.map((seed) => build(seed, leaderNameOf(seed)));

/** Tree-visible nodes · terminated employees are removed at offboarding. */
export const ORG_NODES: OrgNode[] = ALL_NODES.filter((n) => !n.terminated);

export const ORG_BY_ID: Map<string, OrgNode> = new Map(ORG_NODES.map((n) => [n.id, n]));

export const CEO_ID = 'ceo';

/** Maps the active persona to the node it represents in the demo. */
export function getViewerForPersona(persona: Persona): Viewer {
  if (persona === 'leader') return { persona, nodeId: 'mgr-fin' };
  if (persona === 'collaborator') return { persona, nodeId: 'collab-ana' };
  return { persona: 'admin', nodeId: null };
}

export function childrenOf(nodeId: string): OrgNode[] {
  return ORG_NODES.filter((n) => n.managerId === nodeId);
}
