import type { CertificateDesignId } from '../../types';

/** Dados que o certificado imprime · no editor, valores de exemplo. */
export interface CertificateContent {
  learnerName: string;
  courseTitle: string;
  duration: string;
  date: string;
  company: string;
}

export const SAMPLE_CONTENT: CertificateContent = {
  learnerName: 'Ana Beatriz Moraes',
  courseTitle: 'Onboarding: integração de novos colaboradores',
  duration: '3h 43min',
  date: '30/11/2026',
  company: 'Smartleader',
};

export interface CertificateDesignMeta {
  id: CertificateDesignId;
  name: string;
  description: string;
}

/** Base de certificados · os cinco desenhos de `CertificateDesigns.tsx`. */
export const CERTIFICATE_DESIGNS: CertificateDesignMeta[] = [
  { id: 'classic', name: 'Clássico', description: 'Moldura dupla e selo · formal, para treinamentos obrigatórios.' },
  { id: 'gradient', name: 'Gradiente', description: 'Faixa colorida e tipografia grande · moderno e marcante.' },
  { id: 'minimal', name: 'Minimalista', description: 'Muito espaço em branco e um traço de acento.' },
  { id: 'geometric', name: 'Geométrico', description: 'Formas coloridas nos cantos · leve e contemporâneo.' },
  { id: 'midnight', name: 'Midnight', description: 'Fundo escuro com detalhes dourados · premium.' },
];

export function certificateDesignName(id: CertificateDesignId): string {
  return CERTIFICATE_DESIGNS.find((design) => design.id === id)?.name ?? 'Certificado';
}
