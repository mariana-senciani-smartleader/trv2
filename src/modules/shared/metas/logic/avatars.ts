/**
 * Galeria de avatares · espelha as fotos em `public/assets/avatars/`,
 * originalmente copiadas do NutBook do `sml-ui`
 * (`apps/nutbook/public/assets/avatars/`).
 *
 * Para sincronizar quando o NutBook ganhar fotos novas:
 *   cp -R ../../sml-ui/apps/nutbook/public/assets/avatars/. public/assets/avatars/
 *   ls public/assets/avatars/ | sed 's/\.jpg$//' | sort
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
  const slug = AVATAR_SLUGS[hashName(trimmed) % AVATAR_SLUGS.length];
  return `/assets/avatars/${slug}.jpg`;
}
