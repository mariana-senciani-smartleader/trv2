/**
 * Galeria de avatares · espelha as fotos em `public/assets/avatars/`,
 * originalmente copiadas do NutBook do `sml-ui`
 * (`apps/nutbook/public/assets/avatars/`).
 *
 * Para sincronizar quando o NutBook ganhar fotos novas:
 *   cp -R ../../sml-ui/apps/nutbook/public/assets/avatars/. public/assets/avatars/
 *   magick mogrify -resize '320x320^' -strip -interlace Plane -quality 82 \
 *     public/assets/avatars/*.jpg
 *   ls public/assets/avatars/ | sed 's/\.jpg$//' | sort
 *
 * ⚠️ O reencode não é opcional. As fotos do NutBook vêm em 640x640 e 800x1100; o
 * maior `Avatar` do DS tem 128px, então a cópia crua guardava ~7x os pixels que a
 * tela mostra (4 MB a mais no `public/`, que já é o gargalo · ver
 * `.nutshell/conventions/assets.md`). 320px no lado MENOR dá 2,5x de folga sobre o
 * 128px, e o lado menor é o que importa: a foto é recortada num círculo.
 *
 * Reencodar, nunca renomear nem apagar. O caminho é montado em template literal
 * (`/assets/avatars/${slug}.jpg`), então detector de arquivo órfão por nome mente
 * aqui · e o `public/` é compartilhado por todas as branches.
 */
export const AVATAR_SLUGS: readonly string[] = [
  'abby-smith',
  'abraham-baker',
  'adem-lane',
  'adil-floyd',
  'adriana-o-sullivan',
  'alec-whitten',
  'alex-holland',
  'ali-mahdi',
  'aliah-lane',
  'alisa-hester',
  'amanda-carr',
  'amanda-lowery',
  'amelie-cooper',
  'amelie-laurent',
  'ammar-foley',
  'anaiah-whitten',
  'andi-lane',
  'anita-cruz',
  'annie-simmons',
  'annie-stanley',
  'archie-young',
  'ashton-blackwell',
  'ashwin-santiago',
  'ava-bentley',
  'ava-wright',
  'aysha-becker',
  'bailey-richards',
  'bec-ferguson',
  'belle-woods',
  'billie-wright',
  'blake-riley',
  'brianna-ware',
  'bruno',
  'byron-robertson',
  'caitlyn-king',
  'cameron-yang',
  'candice',
  'cohen-lozano',
  'courtney-turner',
  'demi',
  'dillan-nguyen',
  'drew-cano',
  'eduard-franz',
  'elijah-johnson',
  'elisa-nishikawa',
  'elsie-roy',
  'erica-wyatt',
  'ethan-campbell',
  'ethan-valdez',
  'eva-bond',
  'eve-leroy',
  'evelyn-harrison',
  'fleur-cook',
  'florence-shaw',
  'frank-whitaker',
  'franklin-mays',
  'freya-browning',
  'genevieve-mclean',
  'harley-white',
  'harriet-rojas',
  'harry-bender',
  'hasan-johns',
  'heather-kelly',
  'isla-allison',
  'isla-anderson',
  'isobel-fuller',
  'jackson-reed',
  'james-dunn',
  'jay-shepard',
  'jaya-willis',
  'jayden-moss',
  'jessie-meyton',
  'johnny-bell',
  'jonathan-kelly',
  'jordan-burgess',
  'josh-knight',
  'joshua-wilson',
  'julius-vaughan',
  'kaden-scott',
  'kaitlin-hale',
  'kari-rasmussen',
  'kate-morrison',
  'katherine-moss',
  'katy-fuller',
  'kelly-myer',
  'kelly-williams',
  'kelsey-lowe',
  'koray-okumus',
  'kyla-clay',
  'lana',
  'laura-palmer',
  'levi-rocha',
  'leyton-fields',
  'liam-hood',
  'lily-rose-chedjou',
  'loki-bright',
  'lori-bryson',
  'lucy-bond',
  'lula-meyers',
  'lyle-kauffman',
  'maddison-gillespie',
  'madeleine-pitts',
  'marco-kelly',
  'marvin-robbins',
  'mason-phillips',
  'mathilde-lewis',
  'maxwell-tan',
  'megan-sims',
  'mia-ward',
  'mikey-lawrence',
  'mollie-hall',
  'mollie-morgan',
  'molly-vaughan',
  'nala-goins',
  'natali',
  'nic-davidson',
  'nic-fassbender',
  'nicola-harris',
  'nicolas-trevino',
  'nicolas-wang',
  'nikolas-gibbons',
  'noah-pierre',
  'noel-baldwin',
  'olly-schroeder',
  'orlando-diggs',
  'owen-garcia',
  'owen-harding',
  'phoenix',
  'pippa-wilkinson',
  'priya-shepard',
  'rayhan-zua',
  'rene-wells',
  'rhea-levine',
  'rhianna-shepard',
  'rich-wilson',
  'riley-o-moore',
  'rosalee-melvin',
  'ryan-fox',
  'sally-mason',
  'sara-woodman',
  'sarah-page',
  'sienna-hewitt',
  'sophia-perez',
  'stefan-sears',
  'youssef-roberson',
  'zachary-collins',
  'zahir-mays',
  'zahra-christensen',
  'zaid-schwartz',
  'zara-bush',
  'zaynab-donnelly',
  'zoe-silva',
  'zuzanna-burke',
];

/* Pools por gênero · derivados do AVATAR_SLUGS pelo primeiro nome (inglês) da
   foto. Nomes masculinos recebem fotos masculinas e vice-versa. Unissex
   ambíguos (Alex, Andi, Bailey, Jordan, Riley...) ficam de fora pra não arriscar
   mismatch de gênero. */
const FEMALE_SLUGS: readonly string[] = [
  'abby-smith', 'adriana-o-sullivan', 'aliah-lane', 'alisa-hester', 'amanda-carr',
  'amanda-lowery', 'amelie-cooper', 'amelie-laurent', 'anita-cruz', 'annie-simmons',
  'annie-stanley', 'ava-bentley', 'ava-wright', 'aysha-becker', 'bec-ferguson',
  'belle-woods', 'brianna-ware', 'caitlyn-king', 'candice', 'demi', 'elisa-nishikawa',
  'elsie-roy', 'erica-wyatt', 'eva-bond', 'eve-leroy', 'evelyn-harrison', 'fleur-cook',
  'florence-shaw', 'freya-browning', 'genevieve-mclean', 'harriet-rojas', 'heather-kelly',
  'isla-allison', 'isla-anderson', 'isobel-fuller', 'jaya-willis', 'kaitlin-hale',
  'kari-rasmussen', 'kate-morrison', 'katherine-moss', 'katy-fuller', 'kelly-williams',
  'kelsey-lowe', 'kyla-clay', 'lana', 'laura-palmer', 'lily-rose-chedjou', 'lori-bryson',
  'lucy-bond', 'lula-meyers', 'maddison-gillespie', 'madeleine-pitts', 'mathilde-lewis',
  'megan-sims', 'mia-ward', 'mollie-hall', 'mollie-morgan', 'molly-vaughan', 'nala-goins',
  'natali', 'nicola-harris', 'pippa-wilkinson', 'priya-shepard', 'rhea-levine',
  'rhianna-shepard', 'rosalee-melvin', 'sally-mason', 'sara-woodman', 'sarah-page',
  'sienna-hewitt', 'sophia-perez', 'zahra-christensen', 'zara-bush', 'zaynab-donnelly',
  'zoe-silva', 'zuzanna-burke',
];

const MALE_SLUGS: readonly string[] = [
  'abraham-baker', 'adem-lane', 'adil-floyd', 'alec-whitten', 'ali-mahdi', 'ammar-foley',
  'archie-young', 'ashton-blackwell', 'ashwin-santiago', 'bruno', 'byron-robertson',
  'cohen-lozano', 'dillan-nguyen', 'drew-cano', 'eduard-franz', 'elijah-johnson',
  'ethan-campbell', 'ethan-valdez', 'frank-whitaker', 'franklin-mays', 'harry-bender',
  'hasan-johns', 'jackson-reed', 'james-dunn', 'jay-shepard', 'johnny-bell',
  'jonathan-kelly', 'josh-knight', 'joshua-wilson', 'julius-vaughan', 'kaden-scott',
  'koray-okumus', 'levi-rocha', 'leyton-fields', 'liam-hood', 'lyle-kauffman', 'marco-kelly',
  'marvin-robbins', 'mason-phillips', 'maxwell-tan', 'mikey-lawrence', 'nic-fassbender',
  'nicolas-trevino', 'nicolas-wang', 'nikolas-gibbons', 'noah-pierre', 'olly-schroeder',
  'orlando-diggs', 'owen-garcia', 'owen-harding', 'rayhan-zua', 'rich-wilson', 'ryan-fox',
  'stefan-sears', 'youssef-roberson', 'zachary-collins', 'zahir-mays', 'zaid-schwartz',
];

/* Primeiros nomes pt-BR conhecidos · garante acerto onde a heurística "-a = F"
   falha (ex.: Tatiane termina em "e" mas é feminino). */
const FEMALE_FIRST_NAMES = new Set([
  'ana', 'roberta', 'mariana', 'marina', 'juliana', 'julia', 'patricia', 'tatiane',
  'fernanda', 'camila', 'tatiana', 'adriane', 'simone', 'daniele', 'daniela', 'aline',
  'andreia', 'andrea', 'rafaela', 'gabriela', 'beatriz', 'carolina', 'larissa', 'leticia',
  'luana', 'vanessa', 'renata', 'priscila', 'bruna', 'jaqueline', 'isabel', 'isabela',
  'raquel',
]);

const MALE_FIRST_NAMES = new Set([
  'roberto', 'rafael', 'carlos', 'pedro', 'bruno', 'lucas', 'diego', 'andre', 'felipe',
  'rodrigo', 'gabriel', 'guilherme', 'matheus', 'thiago', 'tiago', 'vinicius', 'raphael',
  'joao', 'jose', 'luis', 'luiz',
]);

function normalizeFirstName(fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0] ?? '';
  return first.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

/** Gênero do nome pt-BR · listas conhecidas + heurística "termina em a = F". */
function isFemaleName(fullName: string): boolean {
  const first = normalizeFirstName(fullName);
  if (FEMALE_FIRST_NAMES.has(first)) return true;
  if (MALE_FIRST_NAMES.has(first)) return false;
  return first.endsWith('a');
}

/* Overrides explícitos nome → slug · pra fixar a foto de pessoas específicas
   (ex.: quando o hash cai num rosto de gênero/aparência indesejada, ou pra
   pinar fotos "oficiais" no futuro). Tem prioridade sobre o pool por gênero. */
const NAME_AVATAR_OVERRIDES: Record<string, string> = {
  'Lucas Ferreira': 'elijah-johnson',
};

const ORGANIZATION_OWNER_KEYS = new Set([
  'Organização',
  'organização',
  'Organizacao',
  'organizacao',
]);

/**
 * Hash FNV-1a 32-bit · determinístico, sem deps, distribuição uniforme.
 * https://en.wikipedia.org/wiki/Fowler%E2%80%93Noll%E2%80%93Vo_hash_function
 */
function hashName(name: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < name.length; i++) {
    hash ^= name.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Retorna URL pública de uma foto da galeria para o nome dado.
 *
 * Mesmo nome → sempre a mesma foto (estabilidade visual entre reloads).
 * Retorna `undefined` para:
 * - nome vazio ou whitespace
 * - donos "Organização" (OKR organizacional usa fallback de iniciais "OR")
 *
 * Consumidores devem manter o prop `initials` no `<Avatar>` para que
 * o DS faça fallback automático caso a imagem falhe.
 */
export function getAvatarUrl(name?: string | null): string | undefined {
  if (!name) return undefined;
  const trimmed = name.trim();
  if (!trimmed) return undefined;
  if (ORGANIZATION_OWNER_KEYS.has(trimmed)) return undefined;
  const override = NAME_AVATAR_OVERRIDES[trimmed];
  if (override) return `/assets/avatars/${override}.jpg`;
  /* Foto do gênero correspondente ao nome · estável por nome (mesmo hash). */
  const pool = isFemaleName(trimmed) ? FEMALE_SLUGS : MALE_SLUGS;
  const slug = pool[hashName(trimmed) % pool.length];
  return `/assets/avatars/${slug}.jpg`;
}
