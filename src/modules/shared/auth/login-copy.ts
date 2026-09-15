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
  languages: Record<LoginLocale, string>;
}

export const LOGIN_COPY: Record<LoginLocale, LoginCopy> = {
  'pt-BR': {
    heading: 'Bem-vindo de volta',
    description: 'Acesse sua conta Smartleader para continuar.',
    identifierLabel: 'Login | E-mail | Documento',
    identifierPlaceholder: 'Digite seu login de acesso',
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
    languages: {
      'pt-BR': 'Português',
      'en-US': 'English',
      'es-ES': 'Español',
    },
  },
  'en-US': {
    heading: 'Welcome back',
    description: 'Sign in to your Smartleader account to continue.',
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
    languages: {
      'pt-BR': 'Português',
      'en-US': 'English',
      'es-ES': 'Español',
    },
  },
  'es-ES': {
    heading: 'Bienvenido de nuevo',
    description: 'Accede a tu cuenta Smartleader para continuar.',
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
