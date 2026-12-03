/**
 * Contratos do curso do Treinamento · o editor do admin grava e o colaborador
 * consome o mesmo objeto. Espelha o editor de curso do SML em produção
 * (mapeado em 29/11/2026): Sobre esse curso, Atividades, Facilitadores,
 * Inscrição, Gamificação, Fórum e Trilhas.
 *
 * O `id` do curso é o mesmo id do conteúdo no catálogo da Universidade
 * (`catalog-persistence`) · é esse vínculo que faz o curso aparecer na lista de
 * Conteúdos do admin e no catálogo do colaborador.
 */

/** Os 8 tipos de atividade do "⊕ Conteúdo" do SML. */
export type ActivityType =
  | 'scorm'
  | 'pdf'
  | 'video'
  | 'embed'
  | 'link'
  | 'quiz'
  | 'presential'
  | 'audio';

export type CourseStatus = 'draft' | 'published';

/** Arquivo anexado · o protótipo guarda só nome e tamanho (o binário vive na sessão). */
export interface AttachedFile {
  id: string;
  name: string;
  size: number;
  /** Arquivo servido pelo app (conteúdo de exemplo) · upload de sessão não tem. */
  url?: string;
}

/** Seção de uma lição SCORM · simula o conteúdo do pacote no player do colaborador. */
export interface ScormSection {
  title: string;
  body: string;
}

export type QuizQuestionKind = 'single' | 'multiple';

export interface QuizOption {
  id: string;
  text: string;
  correct: boolean;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  kind: QuizQuestionKind;
  options: QuizOption[];
}

/** Aba Configurações do modal de Quiz. */
export interface QuizSettings {
  description: string;
  questions: QuizQuestion[];
  /** Nota mínima de 0 a 10 · a meta exibida ao colaborador é `minScore * 10`. */
  minScore: number;
  maxAttempts: number;
  showAnswerKey: boolean;
  shuffleAnswers: boolean;
}

export interface PresentialSettings {
  requiredAttendances: number;
  /** Permite concluir indicando que não participou. */
  optionalAttendance: boolean;
}

export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  /** Duração no formato `HH:MM:SS`. */
  duration: string;
  /** scorm · pdf · video · audio */
  file?: AttachedFile | null;
  /** embed · link */
  url?: string;
  /** video · embed · "Bloquear avanço do vídeo" */
  lockSeek?: boolean;
  /** scorm · seções exibidas no player */
  sections?: ScormSection[];
  /** link · domínio exibido no card do colaborador */
  domain?: string;
  quiz?: QuizSettings;
  presential?: PresentialSettings;
}

export interface CourseModule {
  id: string;
  name: string;
  /** Tema curto exibido abaixo do nome do módulo. */
  theme: string;
  activities: Activity[];
  supportMaterials: AttachedFile[];
}

export interface CourseCover {
  url: string;
  source: 'gallery' | 'upload';
}

export interface CourseSettings {
  /** Destacar esse conteúdo · banner de destaques. */
  featured: boolean;
  /** Ocultar conteúdo fora das trilhas. */
  hideOutsideTrails: boolean;
  /** Navegação sequencial · a próxima atividade só libera após concluir a atual. */
  sequentialNavigation: boolean;
}

export interface CertificateSettings {
  templateId: string | null;
  showVersion: boolean;
  requireSignature: boolean;
}

/* ── Certificados ────────────────────────────────────────────────────────── */

/** Quem assina o certificado · o aluno envia a própria assinatura ao concluir. */
export type SignatureRole = 'instructor' | 'facilitator' | 'student';

/**
 * Campo de assinatura posicionado sobre a arte. `x`, `y` e `width` são
 * percentuais da arte, então a posição vale em qualquer tamanho de tela e na
 * geração final em alta resolução.
 */
export interface SignatureField {
  id: string;
  role: SignatureRole;
  /** Rótulo impresso sob a linha · editável (ex.: "Coordenação de RH"). */
  label: string;
  x: number;
  y: number;
  width: number;
}

/** Desenhos da base de certificados · SVG, sem arquivo externo. */
export type CertificateDesignId = 'classic' | 'gradient' | 'minimal' | 'geometric' | 'midnight';

export type CertificateOrientation = 'landscape' | 'portrait';

export type CertificateArt =
  | { kind: 'design'; design: CertificateDesignId }
  /** Arte enviada pelo admin · `url` é um data URL guardado no protótipo. */
  | { kind: 'upload'; url: string; fileName: string };

export interface CertificateTemplate {
  id: string;
  name: string;
  description: string;
  orientation: CertificateOrientation;
  art: CertificateArt;
  signatures: SignatureField[];
  /** Modelo da base · pode ser usado e duplicado, mas não editado nem excluído. */
  builtin: boolean;
  updatedAt: string;
}

export interface Facilitator {
  id: string;
  name: string;
  email: string;
  kind: 'internal' | 'external';
  /** Cargo exibido no card do facilitador. */
  role?: string;
  photoUrl?: string;
}

export type EnrollmentAccess = 'classes' | 'everyone';
export type EnrollmentRequirement = 'optional' | 'mandatory';

export interface Enrollment {
  access: EnrollmentAccess | null;
  requirement: EnrollmentRequirement | null;
  classIds: string[];
}

export interface Achievement {
  id: string;
  name: string;
  /** Percentual de conclusão que desbloqueia a conquista. */
  completionPct: number;
  points: number;
  badgeId: string;
}

export interface Course {
  id: string;
  status: CourseStatus;
  author: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  title: string;
  description: string;
  /** Ids do catálogo de categorias ou nome livre de categoria criada no campo. */
  categoryIds: string[];
  cover: CourseCover | null;
  /** Valor financeiro da criação, como digitado (ex.: "1.200,00"). */
  cost: string;
  learningOutcomes: string[];
  settings: CourseSettings;
  certificate: CertificateSettings;
  modules: CourseModule[];
  facilitators: Facilitator[];
  enrollment: Enrollment;
  achievements: Achievement[];
}

/* ── Colaborador ─────────────────────────────────────────────────────────── */

export interface QuizAttempt {
  correct: number;
  total: number;
  /** Nota de 0 a 100. */
  score: number;
  passed: boolean;
  /** Índices das alternativas escolhidas por questão (na ordem do quiz). */
  answers: string[][];
}

/** Progresso de um colaborador em um curso. */
export interface LearnerProgress {
  completedActivityIds: string[];
  quizAttempts: Record<string, QuizAttempt[]>;
}
