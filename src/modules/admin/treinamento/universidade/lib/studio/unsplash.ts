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

/** Catálogo curado · temas de aprendizagem / liderança / corporativo. */
const CURATED: UnsplashPhoto[] = [
  {
    id: "photo-1522071820081-009f0129c71c",
    urls: {
      regular: unsplashCdn("photo-1522071820081-009f0129c71c", 1200),
      small: unsplashCdn("photo-1522071820081-009f0129c71c", 400),
      thumb: unsplashCdn("photo-1522071820081-009f0129c71c", 200),
    },
    user: { name: "Christina @ wocintechchat.com", links: { html: "https://unsplash.com/@wocintechchat" } },
    links: { html: "https://unsplash.com/photos/2EJCSULRwC8" },
    keywords: ["equipe", "colaboracao", "lideranca", "reuniao", "tech"],
  },
  {
    id: "photo-1552664730-d307ca884978",
    urls: {
      regular: unsplashCdn("photo-1552664730-d307ca884978", 1200),
      small: unsplashCdn("photo-1552664730-d307ca884978", 400),
      thumb: unsplashCdn("photo-1552664730-d307ca884978", 200),
    },
    user: { name: "Jason Goodman", links: { html: "https://unsplash.com/@jasongoodman_youxventures" } },
    links: { html: "https://unsplash.com/photos/Oalh2MojUuk" },
    keywords: ["workshop", "treinamento", "apresentacao", "lideranca"],
  },
  {
    id: "photo-1517245386807-bb43f82c33c4",
    urls: {
      regular: unsplashCdn("photo-1517245386807-bb43f82c33c4", 1200),
      small: unsplashCdn("photo-1517245386807-bb43f82c33c4", 400),
      thumb: unsplashCdn("photo-1517245386807-bb43f82c33c4", 200),
    },
    user: { name: "Headway", links: { html: "https://unsplash.com/@headwayio" } },
    links: { html: "https://unsplash.com/photos/5QgIuuBxKwM" },
    keywords: ["notebook", "trabalho", "escritorio", "produtividade"],
  },
  {
    id: "photo-1529156069898-49953e39b3ac",
    urls: {
      regular: unsplashCdn("photo-1529156069898-49953e39b3ac", 1200),
      small: unsplashCdn("photo-1529156069898-49953e39b3ac", 400),
      thumb: unsplashCdn("photo-1529156069898-49953e39b3ac", 200),
    },
    user: { name: "Duane Mendes", links: { html: "https://unsplash.com/@duane" } },
    links: { html: "https://unsplash.com/photos/zFSo6bnZJTw" },
    keywords: ["pessoas", "diversidade", "cultura", "equipe"],
  },
  {
    id: "photo-1542744173-8e7e53415bb0",
    urls: {
      regular: unsplashCdn("photo-1542744173-8e7e53415bb0", 1200),
      small: unsplashCdn("photo-1542744173-8e7e53415bb0", 400),
      thumb: unsplashCdn("photo-1542744173-8e7e53415bb0", 200),
    },
    user: { name: "Campaign Creators", links: { html: "https://unsplash.com/@campaign_creators" } },
    links: { html: "https://unsplash.com/photos/gMsnXqILjp4" },
    keywords: ["reuniao", "negocios", "estrategia", "lideranca"],
  },
  {
    id: "photo-1454165804606-c3d57bc86b40",
    urls: {
      regular: unsplashCdn("photo-1454165804606-c3d57bc86b40", 1200),
      small: unsplashCdn("photo-1454165804606-c3d57bc86b40", 400),
      thumb: unsplashCdn("photo-1454165804606-c3d57bc86b40", 200),
    },
    user: { name: "Scott Graham", links: { html: "https://unsplash.com/@homajob" } },
    links: { html: "https://unsplash.com/photos/5fNmWej4tAA" },
    keywords: ["planejamento", "dados", "escritorio", "analise"],
  },
  {
    id: "photo-1503676260728-1c00da094a0b",
    urls: {
      regular: unsplashCdn("photo-1503676260728-1c00da094a0b", 1200),
      small: unsplashCdn("photo-1503676260728-1c00da094a0b", 400),
      thumb: unsplashCdn("photo-1503676260728-1c00da094a0b", 200),
    },
    user: { name: "Element5 Digital", links: { html: "https://unsplash.com/@element5digital" } },
    links: { html: "https://unsplash.com/photos/jCIMcOfQd8U" },
    keywords: ["aprendizado", "estudo", "educacao", "livros"],
  },
  {
    id: "photo-1434030216411-0b793f4b4173",
    urls: {
      regular: unsplashCdn("photo-1434030216411-0b793f4b4173", 1200),
      small: unsplashCdn("photo-1434030216411-0b793f4b4173", 400),
      thumb: unsplashCdn("photo-1434030216411-0b793f4b4173", 200),
    },
    user: { name: "Green Chameleon", links: { html: "https://unsplash.com/@creativedotstudio" } },
    links: { html: "https://unsplash.com/photos/s9CC2SKy7JM" },
    keywords: ["estudo", "escrita", "notebook", "aprendizado"],
  },
  {
    id: "photo-1556761175-5973dc0f32e7",
    urls: {
      regular: unsplashCdn("photo-1556761175-5973dc0f32e7", 1200),
      small: unsplashCdn("photo-1556761175-5973dc0f32e7", 400),
      thumb: unsplashCdn("photo-1556761175-5973dc0f32e7", 200),
    },
    user: { name: "LinkedIn Sales Solutions", links: { html: "https://unsplash.com/@linkedinsalesnavigator" } },
    links: { html: "https://unsplash.com/photos/pAtA8xe_iVM" },
    keywords: ["vendas", "conversa", "negocios", "cliente"],
  },
  {
    id: "photo-1551836022-d5d88e9218df",
    urls: {
      regular: unsplashCdn("photo-1551836022-d5d88e9218df", 1200),
      small: unsplashCdn("photo-1551836022-d5d88e9218df", 400),
      thumb: unsplashCdn("photo-1551836022-d5d88e9218df", 200),
    },
    user: { name: "Amy Hirschi", links: { html: "https://unsplash.com/@amyhirschi" } },
    links: { html: "https://unsplash.com/photos/Jlq-m9L1q6A" },
    keywords: ["mulher", "lideranca", "profissional", "escritorio"],
  },
  {
    id: "photo-1521737604893-d14cc237f11d",
    urls: {
      regular: unsplashCdn("photo-1521737604893-d14cc237f11d", 1200),
      small: unsplashCdn("photo-1521737604893-d14cc237f11d", 400),
      thumb: unsplashCdn("photo-1521737604893-d14cc237f11d", 200),
    },
    user: { name: "Annie Spratt", links: { html: "https://unsplash.com/@anniespratt" } },
    links: { html: "https://unsplash.com/photos/QckxruozjRg" },
    keywords: ["equipe", "diversidade", "colaboracao", "startup"],
  },
  {
    id: "photo-1519389950473-47ba0277781c",
    urls: {
      regular: unsplashCdn("photo-1519389950473-47ba0277781c", 1200),
      small: unsplashCdn("photo-1519389950473-47ba0277781c", 400),
      thumb: unsplashCdn("photo-1519389950473-47ba0277781c", 200),
    },
    user: { name: "Marvin Meyer", links: { html: "https://unsplash.com/@marvelous" } },
    links: { html: "https://unsplash.com/photos/SYTO3xs06fU" },
    keywords: ["tech", "inovacao", "codigo", "digital"],
  },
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

function searchCurated(query: string): UnsplashPhoto[] {
  const q = query.trim().toLowerCase()
  if (!q) return CURATED
  return CURATED.filter((photo) => {
    const hay = [photo.user.name, ...(photo.keywords ?? [])].join(" ").toLowerCase()
    return hay.includes(q) || q.split(/\s+/).some((part) => hay.includes(part))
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
