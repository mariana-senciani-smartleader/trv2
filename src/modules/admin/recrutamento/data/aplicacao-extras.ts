/* Options auxiliares pros forms inline das seções dinâmicas do step 2
   (Experiência, Educação, Idiomas, Redes sociais). Mantidos juntos num
   arquivo só pra evitar dispersão · cada array é pequeno. */

export interface SelectOpt {
  value: string;
  label: string;
}

/* ─── Experiência · Tipo de vínculo ──────────────────────────── */

export const TIPO_VINCULO_OPTIONS: SelectOpt[] = [
  { value: 'clt', label: 'CLT' },
  { value: 'pj', label: 'PJ' },
  { value: 'estagio', label: 'Estágio' },
  { value: 'freelancer', label: 'Freelancer' },
  { value: 'temporario', label: 'Temporário' },
  { value: 'voluntario', label: 'Voluntário' },
];

/* ─── Educação · Tipo de curso ───────────────────────────────── */

export const TIPO_CURSO_OPTIONS: SelectOpt[] = [
  { value: 'ensino-medio', label: 'Ensino médio' },
  { value: 'tecnico', label: 'Técnico' },
  { value: 'tecnologo', label: 'Tecnólogo' },
  { value: 'graduacao', label: 'Graduação' },
  { value: 'pos-graduacao', label: 'Pós-graduação' },
  { value: 'mestrado', label: 'Mestrado' },
  { value: 'doutorado', label: 'Doutorado' },
  { value: 'mba', label: 'MBA' },
  { value: 'curso-livre', label: 'Curso livre' },
];

/* ─── Brasil · Estados (UF) ──────────────────────────────────── */

export const BR_ESTADOS_OPTIONS: SelectOpt[] = [
  { value: 'AC', label: 'Acre' },
  { value: 'AL', label: 'Alagoas' },
  { value: 'AP', label: 'Amapá' },
  { value: 'AM', label: 'Amazonas' },
  { value: 'BA', label: 'Bahia' },
  { value: 'CE', label: 'Ceará' },
  { value: 'DF', label: 'Distrito Federal' },
  { value: 'ES', label: 'Espírito Santo' },
  { value: 'GO', label: 'Goiás' },
  { value: 'MA', label: 'Maranhão' },
  { value: 'MT', label: 'Mato Grosso' },
  { value: 'MS', label: 'Mato Grosso do Sul' },
  { value: 'MG', label: 'Minas Gerais' },
  { value: 'PA', label: 'Pará' },
  { value: 'PB', label: 'Paraíba' },
  { value: 'PR', label: 'Paraná' },
  { value: 'PE', label: 'Pernambuco' },
  { value: 'PI', label: 'Piauí' },
  { value: 'RJ', label: 'Rio de Janeiro' },
  { value: 'RN', label: 'Rio Grande do Norte' },
  { value: 'RS', label: 'Rio Grande do Sul' },
  { value: 'RO', label: 'Rondônia' },
  { value: 'RR', label: 'Roraima' },
  { value: 'SC', label: 'Santa Catarina' },
  { value: 'SP', label: 'São Paulo' },
  { value: 'SE', label: 'Sergipe' },
  { value: 'TO', label: 'Tocantins' },
];

/* ─── Idiomas · Nível ────────────────────────────────────────── */

export const NIVEL_IDIOMA_OPTIONS: SelectOpt[] = [
  { value: 'basico', label: 'Básico' },
  { value: 'intermediario', label: 'Intermediário' },
  { value: 'avancado', label: 'Avançado' },
  { value: 'fluente', label: 'Fluente' },
  { value: 'nativo', label: 'Nativo' },
];

/* ─── Habilidades · Nível ─────────────────────────────────────── */

export const NIVEL_HABILIDADE_OPTIONS: SelectOpt[] = [
  { value: 'basico', label: 'Básico' },
  { value: 'intermediario', label: 'Intermediário' },
  { value: 'avancado', label: 'Avançado' },
];

/* ─── Redes sociais · Plataformas ────────────────────────────── */

export type SocialPlatform = 'linkedin' | 'instagram' | 'facebook' | 'x' | 'github';

export interface SocialPlatformOption extends SelectOpt {
  value: SocialPlatform;
  /* URL placeholder pro Input · ajuda o user a ver onde colar */
  urlPlaceholder: string;
  /* Lucide icon name renderizado pelo Icon do sml-ui · cor é aplicada inline
     no SocialPlatformIcon wrapper conforme a brand de cada plataforma. */
  lucideIcon: 'linkedin' | 'instagram' | 'facebook' | 'twitter' | 'github';
  /* Brand color hex · usado pra colorir o ícone (e nada mais · text mantém token). */
  brandColor: string;
}

export const SOCIAL_PLATFORMS: SocialPlatformOption[] = [
  {
    value: 'linkedin',
    label: 'LinkedIn',
    urlPlaceholder: 'https://linkedin.com/in/seu-perfil',
    lucideIcon: 'linkedin',
    brandColor: '#0a66c2',
  },
  {
    value: 'instagram',
    label: 'Instagram',
    urlPlaceholder: 'https://instagram.com/seu_perfil',
    lucideIcon: 'instagram',
    brandColor: '#e1306c',
  },
  {
    value: 'facebook',
    label: 'Facebook',
    urlPlaceholder: 'https://facebook.com/seu.perfil',
    lucideIcon: 'facebook',
    brandColor: '#1877f2',
  },
  {
    value: 'x',
    label: 'X (Twitter)',
    urlPlaceholder: 'https://x.com/seu_perfil',
    lucideIcon: 'twitter',
    brandColor: '#0f172a',
  },
  {
    value: 'github',
    label: 'GitHub',
    urlPlaceholder: 'https://github.com/seu-perfil',
    lucideIcon: 'github',
    brandColor: '#24292e',
  },
];

/* Helper · busca a plataforma por value. Retorna undefined se inválido. */
export function getSocialPlatform(value: string): SocialPlatformOption | undefined {
  return SOCIAL_PLATFORMS.find((p) => p.value === value);
}
