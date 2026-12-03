/**
 * Pessoas de exemplo do protótipo · quem facilita os cursos do catálogo. O seed
 * antigo guardava só o nome, sem acento e sem foto; aqui o nome ganha a grafia
 * em português, um cargo e uma foto do banco de avatares do app
 * (`public/assets/avatars`). Mock · descarta no port.
 */

export interface Person {
  name: string;
  role: string;
  photoUrl: string;
}

/** Grafia em português dos nomes que o seed guarda sem acento. */
const ACCENTS: Record<string, string> = {
  Lucia: 'Lúcia',
  Andre: 'André',
  Patricia: 'Patrícia',
  Julia: 'Júlia',
  Fabio: 'Fábio',
  Sergio: 'Sérgio',
  Marcio: 'Márcio',
  Monica: 'Mônica',
  Claudia: 'Cláudia',
  Vinicius: 'Vinícius',
  Leticia: 'Letícia',
  Vitoria: 'Vitória',
  Antonio: 'Antônio',
  Helio: 'Hélio',
  Debora: 'Débora',
  Barbara: 'Bárbara',
  Flavia: 'Flávia',
  Livia: 'Lívia',
  Tania: 'Tânia',
  Cesar: 'César',
  Joao: 'João',
  Simao: 'Simão',
  Goncalves: 'Gonçalves',
  Araujo: 'Araújo',
  Conceicao: 'Conceição',
  Assuncao: 'Assunção',
  Brandao: 'Brandão',
  Galvao: 'Galvão',
};

const WOMEN = [
  'adriana-o-sullivan',
  'anita-cruz',
  'sophia-perez',
  'zoe-silva',
  'amanda-carr',
  'laura-palmer',
  'natali',
  'sara-woodman',
  'priya-shepard',
  'rhea-levine',
  'lana',
  'eva-bond',
];

const MEN = [
  'levi-rocha',
  'owen-garcia',
  'nicolas-trevino',
  'bruno',
  'marco-kelly',
  'orlando-diggs',
  'noah-pierre',
  'alec-whitten',
  'ethan-campbell',
  'stefan-sears',
  'drew-cano',
  'zachary-collins',
];

const ROLES = [
  'Especialista em Desenvolvimento Humano',
  'Especialista em Pessoas e Cultura',
  'Especialista em Liderança',
  'Especialista em Treinamento',
  'Head de Educação Corporativa',
  'Business Partner de RH',
];

/** Nomes masculinos do seed que terminam em "a" · a heurística erraria. */
const MALE_NAMES = new Set(['Luca', 'Joshua', 'Nikita']);

function hash(text: string): number {
  let value = 0;
  for (const char of text) value = (value * 31 + char.charCodeAt(0)) >>> 0;
  return value;
}

export function portugueseName(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => ACCENTS[part] ?? part)
    .join(' ');
}

/** A mesma pessoa sempre recebe a mesma foto e o mesmo cargo. */
export function personFor(rawName: string): Person {
  const name = portugueseName(rawName.trim());
  const first = rawName.trim().split(/\s+/)[0] ?? '';
  const female = first.endsWith('a') && !MALE_NAMES.has(first);
  const pool = female ? WOMEN : MEN;
  const seed = hash(rawName);
  return {
    name,
    role: ROLES[seed % ROLES.length],
    photoUrl: `/assets/avatars/${pool[seed % pool.length]}.jpg`,
  };
}
