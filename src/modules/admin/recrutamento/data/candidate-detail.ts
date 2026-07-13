import type { Candidate } from './candidates';
import { typeForId } from './candidates';

/* Perfil rico do candidato exibido no drawer de detalhamento (Figma 164-6569).
   Mock de sessão · um fixture único (perfil da Nina Patel do Figma) é
   instanciado por candidato e sobreposto com os campos reais (referral, etapa).
   As edições vivem num map no AcompanharVagaView (não persistem no reload). */

export type CandidateType = 'interno' | 'externo';
export type ExperienceModality = 'presencial' | 'hibrido' | 'remoto';
export type EducationStatus = 'concluido' | 'cursando' | 'trancado';

export interface CandidateExperience {
  id: string;
  company: string;
  companyDomain?: string;
  role: string;
  /** value de TIPO_VINCULO_OPTIONS (clt/pj/...). */
  contract: string;
  modality: ExperienceModality;
  /** Salário mensal em R$ (opcional). */
  salary?: number;
  /** 'YYYY-MM'. */
  startDate: string;
  /** 'YYYY-MM' · ausente quando `current`. */
  endDate?: string;
  current?: boolean;
  description?: string;
}

export interface CandidateEducation {
  id: string;
  institution: string;
  institutionDomain?: string;
  course: string;
  /** value de TIPO_CURSO_OPTIONS (graduacao/pos-graduacao/mba/...). */
  degreeLevel: string;
  status: EducationStatus;
  startDate: string;
  endDate?: string;
  current?: boolean;
  location?: string;
  description?: string;
}

export interface CandidateCertification {
  id: string;
  name: string;
  issuer: string;
  /** 'YYYY-MM' · validade (opcional). */
  expiresAt?: string;
  credentialUrl?: string;
}

export interface CandidateLanguage {
  id: string;
  /** value de LANGUAGE_OPTIONS (en/pt/fr/es...). */
  code: string;
  /** value de NIVEL_IDIOMA_OPTIONS (basico/.../nativo). */
  level: string;
}

export interface CandidateSkill {
  id: string;
  name: string;
  /** value de NIVEL_HABILIDADE_OPTIONS (basico/intermediario/avancado). */
  level: string;
}

export interface CandidateSocial {
  id: string;
  /** value de SOCIAL_PLATFORMS (linkedin/instagram/github/...). */
  platform: string;
  handle: string;
}

export interface CandidateDetail {
  type: CandidateType;
  /** Quem indicou · usado quando o candidato é referral. */
  referredBy?: string;
  phone?: string;
  location?: string;
  /** value de COMO_ENCONTROU_OPTIONS. */
  howFound?: string;
  salaryExpectation?: number;
  resumeFileName?: string;
  about?: string;
  experiences: CandidateExperience[];
  education: CandidateEducation[];
  certifications: CandidateCertification[];
  skills: CandidateSkill[];
  languages: CandidateLanguage[];
  socials: CandidateSocial[];
}

/* ─── Options locais (as demais reusam data/aplicacao-extras + languages) ─── */
export const MODALITY_OPTIONS = [
  { value: 'presencial', label: 'Presencial' },
  { value: 'hibrido', label: 'Híbrido' },
  { value: 'remoto', label: 'Remoto' },
];

export const EDUCATION_STATUS_OPTIONS = [
  { value: 'concluido', label: 'Concluído' },
  { value: 'cursando', label: 'Cursando' },
  { value: 'trancado', label: 'Trancado' },
];

/* Mês/ano pros selects de data (precisão de mês · 'YYYY-MM'). */
export const MONTH_OPTIONS = [
  { value: '01', label: 'Janeiro' },
  { value: '02', label: 'Fevereiro' },
  { value: '03', label: 'Março' },
  { value: '04', label: 'Abril' },
  { value: '05', label: 'Maio' },
  { value: '06', label: 'Junho' },
  { value: '07', label: 'Julho' },
  { value: '08', label: 'Agosto' },
  { value: '09', label: 'Setembro' },
  { value: '10', label: 'Outubro' },
  { value: '11', label: 'Novembro' },
  { value: '12', label: 'Dezembro' },
];

export const YEAR_OPTIONS = Array.from({ length: 2026 - 1980 + 1 }, (_, i) => {
  const y = String(2026 - i);
  return { value: y, label: y };
});

export function splitYM(ym?: string): { year: string; month: string } {
  if (!ym) return { year: '', month: '' };
  const [year, month] = ym.split('-');
  return { year: year ?? '', month: month ?? '' };
}

export function joinYM(year: string, month: string): string {
  return year && month ? `${year}-${month}` : '';
}

/* ─── Helpers de data/label ────────────────────────────────────────────────── */
const MESES_ABBR = [
  'jan', 'fev', 'mar', 'abr', 'mai', 'jun',
  'jul', 'ago', 'set', 'out', 'nov', 'dez',
];

/** '2022-03' → 'mar 2022'. */
export function formatMonthYear(ym?: string): string {
  if (!ym) return '';
  const [y, m] = ym.split('-').map(Number);
  return `${MESES_ABBR[(m - 1 + 12) % 12]} ${y}`;
}

/** Duração entre dois 'YYYY-MM' (ou até hoje se current) · "7 meses" / "1 ano 3 meses". */
export function durationLabel(start: string, end?: string, current?: boolean): string {
  const [sy, sm] = start.split('-').map(Number);
  let ey: number;
  let em: number;
  if (current || !end) {
    const now = new Date(2026, 5); // jun 2026 · base mock fixa (sem depender do relógio)
    ey = now.getFullYear();
    em = now.getMonth() + 1;
  } else {
    [ey, em] = end.split('-').map(Number);
  }
  const total = Math.max(1, (ey - sy) * 12 + (em - sm) + 1);
  const years = Math.floor(total / 12);
  const months = total % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ano${years > 1 ? 's' : ''}`);
  if (months > 0) parts.push(`${months} ${months > 1 ? 'meses' : 'mês'}`);
  return parts.join(' ') || '1 mês';
}

/* ─── Fixture (perfil exato do Figma · Nina Patel) ───────────────────────────── */
export const MOCK_CANDIDATE_DETAIL: CandidateDetail = {
  type: 'externo',
  referredBy: 'Afonso Mango',
  phone: '(11) 91234-5678',
  location: 'São Paulo',
  howFound: 'linkedin',
  salaryExpectation: 10000,
  resumeFileName: 'curriculo.pdf',
  about:
    'Como profissional de Product Design, meu foco é criar experiências intuitivas e envolventes para os usuários. Trabalho em colaboração com equipes multidisciplinares para transformar problemas complexos em soluções simples, sempre guiada por pesquisa e dados.',
  experiences: [
    {
      id: 'exp-0',
      company: 'Google',
      companyDomain: 'google.com',
      role: 'Sr Product Designer',
      contract: 'clt',
      modality: 'hibrido',
      salary: 10000,
      startDate: '2022-03',
      endDate: '2022-09',
      description:
        'Atuando como Sr Product Designer, meu principal objetivo foi entender as necessidades dos usuários e traduzi-las em interfaces consistentes, liderando discovery e handoff com engenharia.',
    },
    {
      id: 'exp-1',
      company: 'Google',
      companyDomain: 'google.com',
      role: 'Product Designer',
      contract: 'clt',
      modality: 'hibrido',
      startDate: '2021-01',
      endDate: '2022-03',
      description:
        'Atuação no design system legado com migração para a nova stack de tecnologia, padronizando componentes e tokens entre os times de produto.',
    },
    {
      id: 'exp-2',
      company: 'Uber',
      companyDomain: 'uber.com',
      role: 'Product Designer',
      contract: 'pj',
      modality: 'presencial',
      startDate: '2020-08',
      endDate: '2020-12',
      description:
        'Atuando como Product Designer, meu principal objetivo foi entender as jornadas de motoristas e parceiros, prototipando e validando fluxos de ponta a ponta.',
    },
  ],
  education: [
    {
      id: 'edu-0',
      institution: 'Harvard University',
      institutionDomain: 'harvard.edu',
      course: 'MBA em Product Management Leadership',
      degreeLevel: 'pos-graduacao',
      status: 'concluido',
      startDate: '2020-01',
      endDate: '2020-12',
      location: 'Massachusetts Hall, Cambridge, MA 02138, Estados Unidos',
      description:
        'Foco em desenvolver skills relevantes para o mercado corporativo da gestão de produtos digitais, com ênfase em liderança e estratégia.',
    },
    {
      id: 'edu-1',
      institution: 'Universidade de São Paulo',
      institutionDomain: 'usp.br',
      course: 'Ciência da Computação',
      degreeLevel: 'graduacao',
      status: 'concluido',
      startDate: '2014-01',
      endDate: '2018-12',
    },
  ],
  certifications: [
    {
      id: 'cert-0',
      name: 'Master of UX Design',
      issuer: 'Nielsen Norman Group',
      expiresAt: '2027-03',
      credentialUrl: '#',
    },
  ],
  skills: [
    { id: 'skill-0', name: 'UX Design', level: 'avancado' },
    { id: 'skill-1', name: 'Gestão de processos analíticos', level: 'intermediario' },
    { id: 'skill-2', name: 'Figma', level: 'avancado' },
    { id: 'skill-3', name: 'Double Diamond', level: 'intermediario' },
    { id: 'skill-4', name: 'UX Research', level: 'intermediario' },
    { id: 'skill-5', name: 'Pesquisa com usuários', level: 'avancado' },
    { id: 'skill-6', name: 'Design Thinking', level: 'avancado' },
    { id: 'skill-7', name: 'Discovery', level: 'intermediario' },
    { id: 'skill-8', name: 'Analytics', level: 'basico' },
  ],
  languages: [
    { id: 'lang-0', code: 'en', level: 'avancado' },
    { id: 'lang-1', code: 'pt', level: 'nativo' },
    { id: 'lang-2', code: 'fr', level: 'intermediario' },
    { id: 'lang-3', code: 'es', level: 'basico' },
  ],
  socials: [
    { id: 'soc-0', platform: 'instagram', handle: '@nina.patel' },
    { id: 'soc-1', platform: 'linkedin', handle: 'in/nina_patel' },
    { id: 'soc-2', platform: 'github', handle: '/nina_patel' },
  ],
};

const REFERRERS = ['Afonso Mango', 'Beatriz Lemos', 'Caio Pereira', 'Daniela Souza', 'Eduardo Ramos'];

/** Nome determinístico de quem indicou · estável por candidato. Usado no seed do
    detail e ao ligar a indicação pelo menu do drawer (mesmo nome nos dois casos). */
export function referrerForId(id: string): string {
  return REFERRERS[hashSeed(id) % REFERRERS.length];
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

let addSeq = 0;
/** id único pra entradas criadas no modo de edição (add). */
export function makeDetailId(prefix: string): string {
  addSeq += 1;
  return `${prefix}-new-${addSeq}`;
}

/* Clona o fixture pro candidato · ids por índice (estáveis no seed), sobrepõe
   referral/tipo derivados do candidato. */
export function buildCandidateDetail(c: Candidate): CandidateDetail {
  const base = MOCK_CANDIDATE_DETAIL;
  return {
    ...base,
    type: typeForId(c.id),
    referredBy: c.referral ? referrerForId(c.id) : undefined,
    experiences: base.experiences.map((e, i) => ({ ...e, id: `${c.id}-exp-${i}` })),
    education: base.education.map((e, i) => ({ ...e, id: `${c.id}-edu-${i}` })),
    certifications: base.certifications.map((e, i) => ({ ...e, id: `${c.id}-cert-${i}` })),
    skills: base.skills.map((e, i) => ({ ...e, id: `${c.id}-skill-${i}` })),
    languages: base.languages.map((e, i) => ({ ...e, id: `${c.id}-lang-${i}` })),
    socials: base.socials.map((e, i) => ({ ...e, id: `${c.id}-soc-${i}` })),
  };
}
