/* Step 5 · Publicação da vaga (Figma 87-17716).
   Tipo de publicação + plataformas de divulgação externas (mock). */

export type TipoPublicacao = 'externa' | 'interna' | 'externa-interna';

/* Estado do Step 5 · tipo da publicação + ids das plataformas habilitadas. */
export interface PublicacaoState {
  tipo: TipoPublicacao;
  plataformas: string[];
}

export interface PlataformaDivulgacao {
  id: string;
  name: string;
  /** Domínio · usado pra buscar o favicon (logo) da plataforma. */
  domain: string;
}

/* Plataformas de divulgação de vagas (mock · matches Figma 87-17716). */
export const PLATAFORMAS_DIVULGACAO: PlataformaDivulgacao[] = [
  { id: 'google', name: 'Google vagas', domain: 'google.com' },
  { id: 'linkedin', name: 'LinkedIn', domain: 'linkedin.com' },
  { id: 'catho', name: 'Catho', domain: 'catho.com' },
  { id: 'netvagas', name: 'Netvagas', domain: 'netvagas.com' },
  { id: 'jooble', name: 'Jooble', domain: 'jooble.com' },
  { id: '99hunters', name: '99Hunters', domain: '99hunters.com' },
  { id: 'beebee', name: 'BeeBee', domain: 'beebee.com' },
  { id: 'glassdoor', name: 'Glassdoor', domain: 'glassdoor.com' },
  { id: 'solides', name: 'Sólides', domain: 'solides.com.br' },
];

/* Favicon da plataforma pelo domínio · serviço sem key (DuckDuckGo ip3).
   Fallback (inicial colorida) tratado no <img onError> do PlatformLogo. */
export function faviconUrl(domain: string): string {
  return `https://icons.duckduckgo.com/ip3/${domain}.ico`;
}
