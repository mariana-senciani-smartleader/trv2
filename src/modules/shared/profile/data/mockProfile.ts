/**
 * Mock do perfil de colaborador · protótipo visual.
 *
 * A pessoa é a mesma do org chart (`hierarquia/data/mockOrg.ts` · `collab-ana`),
 * então avatar, cargo, matrícula e média batem entre as duas telas.
 */

export interface ProfileField {
  id: string;
  label: string;
  value: string;
  /** Valor mascarado por padrão · revela com o olho (ex. CPF). */
  sensitive?: boolean;
  /** Texto auxiliar na mesma linha, depois de um `·` (ex. tempo de casa). */
  suffix?: string;
}

/**
 * "5 anos, 7 meses e 10 dias" · distância exata entre a data e hoje.
 *
 * Calculado no carregamento do módulo, não no render: ler o relógio durante o
 * render é impuro (regra `react-hooks/purity`) e o valor não precisa mudar
 * dentro da sessão.
 */
function exactElapsed(isoDate: string, today: Date): string {
  const start = new Date(`${isoDate}T00:00:00`);

  let years = today.getFullYear() - start.getFullYear();
  let months = today.getMonth() - start.getMonth();
  let days = today.getDate() - start.getDate();

  if (days < 0) {
    months -= 1;
    /* Dia 0 do mês atual = último dia do mês anterior · fecha o empréstimo
       com o tamanho real do mês, não com 30 fixos. */
    days += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? 'ano' : 'anos'}`);
  if (months > 0) parts.push(`${months} ${months === 1 ? 'mês' : 'meses'}`);
  if (days > 0) parts.push(`${days} ${days === 1 ? 'dia' : 'dias'}`);

  if (parts.length === 0) return 'hoje';
  if (parts.length === 1) return parts[0];
  return `${parts.slice(0, -1).join(', ')} e ${parts[parts.length - 1]}`;
}

/** Admissão da pessoa mock · fonte do "01/02/2021" e do tempo de casa. */
const ADMISSION_DATE = '2021-02-01';
const ADMISSION_ELAPSED = exactElapsed(ADMISSION_DATE, new Date());

export interface EducationEntry {
  id: string;
  degree: string;
  institution: string;
  field: string;
  period: string;
}

export interface ExperienceRole {
  id: string;
  title: string;
  period: string;
}

export interface ExperienceEntry {
  id: string;
  company: string;
  tenure: string;
  roles: ExperienceRole[];
}

export interface AttachmentEntry {
  id: string;
  name: string;
  size: string;
  /** Preview real · só para imagem. Documento cai no ícone de arquivo. */
  thumbnailUrl?: string;
}

export interface EmployeeProfile {
  name: string;
  role: string;
  area: string;
  managerName: string;
  avatarUrl: string;
  coverUrl: string;
  averageScore: string;
  about: string;
  registrationFields: ProfileField[];
  customFields: ProfileField[];
  education: EducationEntry[];
  experience: ExperienceEntry[];
  attachments: AttachmentEntry[];
}

export const EMPLOYEE_PROFILE: EmployeeProfile = {
  name: 'Ana Beltrão',
  role: 'Analista Financeiro Pleno',
  area: 'Financeiro',
  managerName: 'Helena Vasconcelos',
  avatarUrl: '/assets/profiles/profile-collab-ana.png',
  coverUrl: '/assets/profiles/profile-cover.png',
  averageScore: '86,40%',
  about:
    'Analista de finanças com 8 anos de estrada entre controladoria e planejamento. '
    + 'Hoje cuido do forecast mensal, do fechamento da unidade Morumbi e do acompanhamento '
    + 'de PLR do time comercial. Gosto de transformar planilha bagunçada em painel que a '
    + 'liderança consegue ler em 30 segundos.',

  registrationFields: [
    { id: 'email', label: 'E-mail', value: 'ana.beltrao@empresa.com' },
    { id: 'phone', label: 'Telefone', value: '(11) 98472-3310' },
    { id: 'document', label: 'Documento', value: '342.918.760-15', sensitive: true },
    { id: 'education-level', label: 'Escolaridade', value: 'Pós-graduação' },
    { id: 'marital-status', label: 'Estado Civil', value: 'Solteira' },
    {
      id: 'admission',
      label: 'Data de Admissão',
      value: '01/02/2021',
      suffix: ADMISSION_ELAPSED,
    },
    { id: 'registration', label: 'Matrícula', value: 'CB-004510' },
  ],

  customFields: [
    { id: 'plr', label: 'Fator de PLR (Salários)', value: '1,5' },
    { id: 'history', label: 'Histórico', value: '' },
    { id: 'disc', label: 'Informações DISC', value: 'Perfil C · Conformidade' },
    { id: 'new-field', label: 'Novo campo', value: '' },
    { id: 'record', label: 'Prontuário do colaborador', value: '' },
  ],

  education: [
    {
      id: 'mba',
      degree: 'MBA em Finanças Corporativas',
      institution: 'Insper',
      field: 'Finanças, Controladoria',
      period: 'fev 22 - dez 23',
    },
    {
      id: 'graduation',
      degree: 'Ciências Contábeis',
      institution: 'PUC-SP',
      field: 'Bacharelado',
      period: 'fev 13 - dez 17',
    },
  ],

  experience: [
    {
      id: 'smartleader',
      company: 'Smartleader Oficial',
      tenure: 'Há mais de 5 anos',
      roles: [
        { id: 'pleno', title: 'Analista Financeiro Pleno', period: 'fev 2023 - Atualmente' },
        { id: 'junior', title: 'Analista Financeiro Júnior', period: 'fev 2021 - jan 2023' },
      ],
    },
    {
      id: 'atelie',
      company: 'Grupo Ateliê Contábil',
      tenure: '2 anos e 4 meses',
      roles: [
        { id: 'assistant', title: 'Assistente Financeiro', period: 'out 2018 - jan 2021' },
      ],
    },
  ],

  attachments: [
    { id: 'mba-certificate', name: 'certificado-mba-insper.pdf', size: '340 KB' },
    { id: 'contract', name: 'contrato-de-trabalho.pdf', size: '128 KB' },
    {
      id: 'badge-photo',
      name: 'foto-cracha.png',
      size: '96 KB',
      thumbnailUrl: '/assets/profiles/profile-collab-ana.png',
    },
  ],
};

export const PROFILE_TABS = [
  { label: 'Dashboard' },
  { label: 'Perfil' },
  { label: 'PDI' },
  { label: 'Matrizes' },
  { label: 'Atividades' },
  { label: 'Assinaturas' },
] as const;
