/**
 * Busca de imagens Unsplash pro picker de thumbnail.
 * Com `VITE_UNSPLASH_ACCESS_KEY` usa a API oficial; sem chave, filtra um
 * catálogo curado (URLs Unsplash CDN) pra o wizard funcionar offline/dev.
 */

export interface UnsplashPhoto {
  id: string
  urls: {
    regular: string
    small: string
    thumb: string
  }
  user: {
    name: string
    links: { html: string }
  }
  links: { html: string }
  /** Só no fallback curado · ajuda a filtrar sem API. */
  keywords?: string[]
}

const ACCESS_KEY = import.meta.env.VITE_UNSPLASH_ACCESS_KEY as string | undefined

function unsplashCdn(photoId: string, width: number): string {
  return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${width}&q=80`
}

interface Credito {
  nome: string
  perfil: string
  foto: string
}

/** O catálogo de demonstração não carrega o crédito de cada foto · com a
 *  `VITE_UNSPLASH_ACCESS_KEY` a API devolve autor e link de verdade. */
const SEM_CREDITO: Credito = { nome: "Unsplash", perfil: "https://unsplash.com", foto: "https://unsplash.com" }

function foto(id: string, credito: Credito, keywords: string[]): UnsplashPhoto {
  return {
    id,
    urls: {
      regular: unsplashCdn(id, 1200),
      small: unsplashCdn(id, 400),
      thumb: unsplashCdn(id, 200),
    },
    user: { name: credito.nome, links: { html: credito.perfil } },
    links: { html: credito.foto },
    keywords,
  }
}

/** Catálogo curado · temas de aprendizagem, liderança e rotina corporativa.
 *  As tags são escritas sem acento de propósito: a busca normaliza os dois
 *  lados, então "liderança" e "lideranca" chegam no mesmo lugar. */
const CURATED: UnsplashPhoto[] = [
  foto("photo-1522071820081-009f0129c71c", { nome: "Christina @ wocintechchat.com", perfil: "https://unsplash.com/@wocintechchat", foto: "https://unsplash.com/photos/2EJCSULRwC8" }, ["equipe", "colaboracao", "lideranca", "reuniao", "tech"]),
  foto("photo-1552664730-d307ca884978", { nome: "Jason Goodman", perfil: "https://unsplash.com/@jasongoodman_youxventures", foto: "https://unsplash.com/photos/Oalh2MojUuk" }, ["workshop", "treinamento", "apresentacao", "lideranca"]),
  foto("photo-1517245386807-bb43f82c33c4", { nome: "Headway", perfil: "https://unsplash.com/@headwayio", foto: "https://unsplash.com/photos/5QgIuuBxKwM" }, ["notebook", "trabalho", "escritorio", "produtividade", "seguranca", "processo"]),
  foto("photo-1529156069898-49953e39b3ac", { nome: "Duane Mendes", perfil: "https://unsplash.com/@duane", foto: "https://unsplash.com/photos/zFSo6bnZJTw" }, ["pessoas", "diversidade", "cultura", "equipe", "comemoracao", "celebracao"]),
  foto("photo-1542744173-8e7e53415bb0", { nome: "Campaign Creators", perfil: "https://unsplash.com/@campaign_creators", foto: "https://unsplash.com/photos/gMsnXqILjp4" }, ["reuniao", "negocios", "estrategia", "lideranca"]),
  foto("photo-1454165804606-c3d57bc86b40", { nome: "Scott Graham", perfil: "https://unsplash.com/@homajob", foto: "https://unsplash.com/photos/5fNmWej4tAA" }, ["planejamento", "dados", "escritorio", "analise"]),
  foto("photo-1503676260728-1c00da094a0b", { nome: "Element5 Digital", perfil: "https://unsplash.com/@element5digital", foto: "https://unsplash.com/photos/jCIMcOfQd8U" }, ["aprendizado", "estudo", "educacao", "livros"]),
  foto("photo-1434030216411-0b793f4b4173", { nome: "Green Chameleon", perfil: "https://unsplash.com/@creativedotstudio", foto: "https://unsplash.com/photos/s9CC2SKy7JM" }, ["estudo", "escrita", "notebook", "aprendizado"]),
  foto("photo-1556761175-5973dc0f32e7", { nome: "LinkedIn Sales Solutions", perfil: "https://unsplash.com/@linkedinsalesnavigator", foto: "https://unsplash.com/photos/pAtA8xe_iVM" }, ["vendas", "conversa", "negocios", "cliente"]),
  foto("photo-1551836022-d5d88e9218df", { nome: "Amy Hirschi", perfil: "https://unsplash.com/@amyhirschi", foto: "https://unsplash.com/photos/Jlq-m9L1q6A" }, ["mulher", "lideranca", "profissional", "escritorio"]),
  foto("photo-1521737604893-d14cc237f11d", { nome: "Annie Spratt", perfil: "https://unsplash.com/@anniespratt", foto: "https://unsplash.com/photos/QckxruozjRg" }, ["equipe", "diversidade", "colaboracao", "startup", "comemoracao", "onboarding"]),
  foto("photo-1519389950473-47ba0277781c", { nome: "Marvin Meyer", perfil: "https://unsplash.com/@marvelous", foto: "https://unsplash.com/photos/SYTO3xs06fU" }, ["tech", "inovacao", "codigo", "digital"]),
  foto("photo-1600880292203-757bb62b4baf", SEM_CREDITO, ["onboarding", "integracao", "boas-vindas", "equipe", "conversa", "cafe"]),
  foto("photo-1521791136064-7986c2920216", SEM_CREDITO, ["parceria", "acordo", "negocios", "aperto de mao", "cliente"]),
  foto("photo-1531482615713-2afd69097998", SEM_CREDITO, ["foco", "trabalho", "home office", "computador", "produtividade"]),
  foto("photo-1577896851231-70ef18881754", SEM_CREDITO, ["educacao", "sala de aula", "aprendizado", "professor", "escola"]),
  foto("photo-1573164713714-d95e436ab8d6", SEM_CREDITO, ["mulher", "tecnologia", "desenvolvedora", "codigo", "diversidade"]),
  foto("photo-1507003211169-0a1dd7228f2d", SEM_CREDITO, ["retrato", "profissional", "pessoa", "perfil", "lideranca", "seguranca", "equipe"]),
  foto("photo-1591115765373-5207764f72e7", SEM_CREDITO, ["seguranca", "obra", "operacional", "capacete", "industria", "treinamento", "operacional"]),
  foto("photo-1498050108023-c5249f4df085", SEM_CREDITO, ["codigo", "programacao", "tech", "digital", "desenvolvimento"]),
  foto("photo-1587560699334-cc4ff634909a", SEM_CREDITO, ["saude", "bem-estar", "cuidado", "pessoas", "qualidade de vida"]),
  foto("photo-1515169067868-5387ec356754", SEM_CREDITO, ["criatividade", "ideias", "inovacao", "cores", "design"]),
  foto("photo-1484712401471-05c7215830eb", SEM_CREDITO, ["comemoracao", "conquista", "celebracao", "time", "resultado", "equipe", "cultura"]),
  foto("photo-1543269865-cbf427effbad", SEM_CREDITO, ["colaboracao", "mesa", "projeto", "equipe", "reuniao"]),
]

function mapApiResult(raw: {
  id: string
  urls: { regular: string; small: string; thumb: string }
  user: { name: string; links: { html: string } }
  links: { html: string }
}): UnsplashPhoto {
  return {
    id: raw.id,
    urls: {
      regular: raw.urls.regular,
      small: raw.urls.small,
      thumb: raw.urls.thumb,
    },
    user: {
      name: raw.user.name,
      links: { html: raw.user.links.html },
    },
    links: { html: raw.links.html },
  }
}

/**
 * Minúsculas sem acento · as tags do catálogo são escritas sem acento
 * ("lideranca") e quem busca digita "liderança". Sem normalizar os dois lados,
 * a busca mais óbvia da tela não devolvia nada.
 */
function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
}

/** Plural simples · "equipes" acha "equipe", "lideres" acha "lider". */
function stem(word: string): string {
  return word.replace(/(oes|aes|ais|eis|is|ns|s)$/u, "")
}

function searchCurated(query: string): UnsplashPhoto[] {
  const termos = normalize(query)
    .split(/[\s,]+/)
    .filter(Boolean)
  if (termos.length === 0) return CURATED
  return CURATED.filter((photo) => {
    const hay = normalize([photo.user.name, ...(photo.keywords ?? [])].join(" "))
    return termos.some((termo) => hay.includes(termo) || hay.includes(stem(termo)))
  })
}

export function hasUnsplashApiKey(): boolean {
  return Boolean(ACCESS_KEY && ACCESS_KEY.trim().length > 0)
}

/**
 * Busca fotos. Sem chave, usa catálogo curado (sempre resolve).
 */
export async function searchUnsplashPhotos(
  query: string,
  signal?: AbortSignal,
): Promise<{ photos: UnsplashPhoto[]; source: "api" | "curated" }> {
  const q = query.trim() || "leadership learning"

  if (!hasUnsplashApiKey()) {
    return { photos: searchCurated(query), source: "curated" }
  }

  const url = new URL("https://api.unsplash.com/search/photos")
  url.searchParams.set("query", q)
  url.searchParams.set("per_page", "12")
  url.searchParams.set("orientation", "landscape")

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Client-ID ${ACCESS_KEY!.trim()}` },
    signal,
  })

  if (!res.ok) {
    // Fallback silencioso · rate limit / chave inválida não bloqueia o wizard.
    return { photos: searchCurated(query), source: "curated" }
  }

  const data = (await res.json()) as { results?: Parameters<typeof mapApiResult>[0][] }
  const photos = (data.results ?? []).map(mapApiResult)
  if (photos.length === 0) {
    return { photos: searchCurated(query), source: "curated" }
  }
  return { photos, source: "api" }
}

/** URL de uso na academia + crédito Unsplash (guideline de hotlink). */
export function photoToThumbnailUrl(photo: UnsplashPhoto): string {
  const base = photo.urls.regular
  const joiner = base.includes("?") ? "&" : "?"
  return `${base}${joiner}utm_source=smartleader&utm_medium=referral`
}

/** Atalhos de busca da galeria · cobrem o que o catálogo curado tem de fato,
 *  pra ninguém ficar adivinhando palavra que não devolve nada. */
export const SEARCH_SUGGESTIONS = [
  'liderança',
  'equipe',
  'treinamento',
  'onboarding',
  'aprendizado',
  'diversidade',
  'tecnologia',
  'segurança',
  'comemoração',
] as const
