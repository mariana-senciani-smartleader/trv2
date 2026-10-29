/**
 * Foto de avatar do mock · DESCARTA no port (a foto vem do cadastro da pessoa).
 * Fotos humanas do NutBook (`sml-ui/apps/nutbook/public/assets/avatars`), copiadas
 * só as usadas para `public/assets/avatars`. As pessoas da dashboard da Formal
 * têm foto escolhida; quem não está no mapa recebe uma do acervo pelo nome, para
 * a mesma pessoa ter sempre a mesma foto em todos os cards.
 */
const PHOTOS_BY_NAME: Record<string, string> = {
  'Ana Beatriz Souza': 'katherine-moss',
  'Bruno Carvalho': 'archie-young',
  'Marina Couto': 'sienna-hewitt',
  'Carlos Mendes': 'nikolas-gibbons',
  'Daniela Rocha': 'brianna-ware',
  'Eduardo Prado': 'elijah-johnson',
  'Rafael Nunes': 'ammar-foley',
  'Fernanda Alves': 'fleur-cook',
  'Gustavo Pires': 'frank-whitaker',
  'Helena Duarte': 'amelie-laurent',
  'Igor Santana': 'harry-bender',
  'Juliana Freitas': 'ava-wright',
  'Lucas Teixeira': 'eduard-franz',
  'Patrícia Gomes': 'courtney-turner',
};

/** Fotos disponíveis em `public/assets/avatars`. */
const POOL: readonly string[] = [
  'abraham-baker',
  'alec-whitten',
  'ali-mahdi',
  'amelie-laurent',
  'ammar-foley',
  'andi-lane',
  'anita-cruz',
  'archie-young',
  'ashwin-santiago',
  'ava-wright',
  'aysha-becker',
  'brianna-ware',
  'byron-robertson',
  'caitlyn-king',
  'candice',
  'courtney-turner',
  'demi',
  'eduard-franz',
  'elijah-johnson',
  'ethan-campbell',
  'fleur-cook',
  'frank-whitaker',
  'harry-bender',
  'isla-allison',
  'jackson-reed',
  'james-dunn',
  'jonathan-kelly',
  'kate-morrison',
  'katherine-moss',
  'lana',
  'liam-hood',
  'lucy-bond',
  'marco-kelly',
  'mia-ward',
  'natali',
  'nikolas-gibbons',
  'noah-pierre',
  'owen-garcia',
  'phoenix',
  'rene-wells',
  'sienna-hewitt',
  'sophia-perez',
  'zoe-silva',
];

const url = (file: string) => `/assets/avatars/${file}.jpg`;

export function photoOf(name: string): string {
  const named = PHOTOS_BY_NAME[name];
  if (named) return url(named);
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 9973;
  return url(POOL[hash % POOL.length]);
}
