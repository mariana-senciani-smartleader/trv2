export type LoginLocale = 'pt-BR' | 'en-US' | 'es-ES';

export interface LoginCopy {
  heading: string;
  description: string;
  identifierLabel: string;
  identifierPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  showPassword: string;
  hidePassword: string;
  rememberMe: string;
  forgotPassword: string;
  submit: string;
  submitting: string;
  oauthDivider: string;
  google: string;
  microsoft: string;
  signupPrompt: string;
  signupCta: string;
  terms: string;
  languageLabel: string;
  identifierRequired: string;
  passwordRequired: string;
  forgotMock: string;
  asideLabel: string;
  asideQuote: string;
  asideBody: string;
  asideAuthorLabel: string;
  asideAuthorName: string;
  asideAuthorRole: string;
  asideTagsLabel: string;
  asideTags: [string, string, string];
  languages: Record<LoginLocale, string>;
}

export const LOGIN_COPY: Record<LoginLocale, LoginCopy> = {
  'pt-BR': {
    heading: 'Bem-vindo de volta',
    description: 'Entre para acessar sua conta Smartleader.',
    identifierLabel: 'Login | E-mail | Documento',
    identifierPlaceholder: 'Digite aqui seu login de acesso',
    passwordLabel: 'Senha',
    passwordPlaceholder: 'Digite sua senha',
    showPassword: 'Mostrar senha',
    hidePassword: 'Ocultar senha',
    rememberMe: 'Lembrar-me',
    forgotPassword: 'Esqueceu a senha?',
    submit: 'Acessar',
    submitting: 'Acessando...',
    oauthDivider: 'ou continue com',
    google: 'Google',
    microsoft: 'Microsoft',
    signupPrompt: 'Ainda não tem uma conta?',
    signupCta: 'Junte-se a Smartleader',
    terms: 'Termos de Uso e Política de Privacidade',
    languageLabel: 'Idioma',
    identifierRequired: 'Informe seu login, e-mail ou documento.',
    passwordRequired: 'Informe sua senha.',
    forgotMock: 'Recuperação de senha ainda é proposta · mock.',
    asideLabel: 'Depoimento Smartleader',
    asideQuote: 'Tudo que o time precisa, em um só lugar',
    asideBody:
      'Metas, feedback e PDI deixaram de ser planilhas. A liderança acompanha pessoas com clareza e a equipe sente o progresso no dia a dia.',
    asideAuthorLabel: 'Depoimento de',
    asideAuthorName: 'Camila Rocha',
    asideAuthorRole: 'Head de People · empresa cliente',
    asideTagsLabel: 'Pontos fortes',
    asideTags: ['Metas', 'Feedback', 'PDI'],
    languages: {
      'pt-BR': 'Português',
      'en-US': 'English',
      'es-ES': 'Español',
    },
  },
  'en-US': {
    heading: 'Welcome back',
    description: 'Sign in to access your Smartleader account.',
    identifierLabel: 'Login | Email | Document',
    identifierPlaceholder: 'Enter your access login',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter your password',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    rememberMe: 'Remember me',
    forgotPassword: 'Forgot your password?',
    submit: 'Sign in',
    submitting: 'Signing in...',
    oauthDivider: 'or continue with',
    google: 'Google',
    microsoft: 'Microsoft',
    signupPrompt: "Don't have an account yet?",
    signupCta: 'Join Smartleader',
    terms: 'Terms of Use and Privacy Policy',
    languageLabel: 'Language',
    identifierRequired: 'Enter your login, email, or document.',
    passwordRequired: 'Enter your password.',
    forgotMock: 'Password recovery is still a proposal · mock.',
    asideLabel: 'Smartleader testimonial',
    asideQuote: 'Everything people teams need, in one place',
    asideBody:
      'Goals, feedback, and IDPs stopped living in spreadsheets. Leaders follow people with clarity, and teams feel progress every day.',
    asideAuthorLabel: 'Shared by',
    asideAuthorName: 'Camila Rocha',
    asideAuthorRole: 'Head of People · customer company',
    asideTagsLabel: 'Strengths',
    asideTags: ['Goals', 'Feedback', 'IDP'],
    languages: {
      'pt-BR': 'Português',
      'en-US': 'English',
      'es-ES': 'Español',
    },
  },
  'es-ES': {
    heading: 'Bienvenido de nuevo',
    description: 'Inicia sesión para acceder a tu cuenta Smartleader.',
    identifierLabel: 'Login | Correo | Documento',
    identifierPlaceholder: 'Escribe tu login de acceso',
    passwordLabel: 'Contraseña',
    passwordPlaceholder: 'Escribe tu contraseña',
    showPassword: 'Mostrar contraseña',
    hidePassword: 'Ocultar contraseña',
    rememberMe: 'Recordarme',
    forgotPassword: '¿Olvidaste tu contraseña?',
    submit: 'Acceder',
    submitting: 'Accediendo...',
    oauthDivider: 'o continúa con',
    google: 'Google',
    microsoft: 'Microsoft',
    signupPrompt: '¿Todavía no tienes una cuenta?',
    signupCta: 'Únete a Smartleader',
    terms: 'Términos de Uso y Política de Privacidad',
    languageLabel: 'Idioma',
    identifierRequired: 'Ingresa tu login, correo o documento.',
    passwordRequired: 'Ingresa tu contraseña.',
    forgotMock: 'La recuperación de contraseña aún es propuesta · mock.',
    asideLabel: 'Testimonio Smartleader',
    asideQuote: 'Todo lo que el equipo necesita, en un solo lugar',
    asideBody:
      'Metas, feedback y PDI dejaron de ser planillas. Los líderes acompañan personas con claridad y el equipo siente el progreso cada día.',
    asideAuthorLabel: 'Compartido por',
    asideAuthorName: 'Camila Rocha',
    asideAuthorRole: 'Head of People · empresa cliente',
    asideTagsLabel: 'Fortalezas',
    asideTags: ['Metas', 'Feedback', 'PDI'],
    languages: {
      'pt-BR': 'Português',
      'en-US': 'English',
      'es-ES': 'Español',
    },
  },
};

export function resolveLoginLocale(language: string): LoginLocale {
  if (language === 'en-US' || language === 'es-ES') return language;
  return 'pt-BR';
}
