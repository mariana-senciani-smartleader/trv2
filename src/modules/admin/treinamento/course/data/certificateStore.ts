/**
 * Modelos de certificado · base fixa (5 desenhos) + os que o admin cria a
 * partir de uma arte própria. Store mock em localStorage, descarta no port.
 */
import { useSyncExternalStore } from 'react';
import { CERTIFICATE_DESIGNS } from '../editor/certificates/certificateContent';
import { clampField } from '../rules/certificate';
import type { CertificateDesignId, CertificateTemplate, SignatureField } from '../types';
import { newId } from './seed';

const KEY = 'training-certificates-v1';
const EVENT = 'training-certificates-change';

/**
 * Onde as duas assinaturas nascem em cada desenho · cada arte tem um espaço
 * livre diferente (o selo do Clássico, a faixa do Gradiente, o texto à
 * esquerda do Minimalista), então a posição é por modelo, não uma só.
 */
const DEFAULT_SLOTS: Record<CertificateDesignId, { x: number; y: number; width: number }[]> = {
  classic: [
    { x: 14, y: 78, width: 26 },
    { x: 44, y: 78, width: 26 },
  ],
  gradient: [
    { x: 58, y: 58, width: 32 },
    { x: 58, y: 73, width: 32 },
  ],
  minimal: [
    { x: 58, y: 56, width: 32 },
    { x: 58, y: 71, width: 32 },
  ],
  geometric: [
    { x: 18, y: 80, width: 26 },
    { x: 46, y: 80, width: 26 },
  ],
  midnight: [
    { x: 14, y: 80, width: 26 },
    { x: 44, y: 80, width: 26 },
  ],
};

function defaultSignatures(design: CertificateDesignId): SignatureField[] {
  const [first, second] = DEFAULT_SLOTS[design];
  return [
    clampField({ id: `${design}-instructor`, role: 'instructor', label: 'Professor responsável', ...first }),
    clampField({ id: `${design}-facilitator`, role: 'facilitator', label: 'Facilitador do treinamento', ...second }),
  ];
}

/** Base de certificados · sempre presente, nunca editável. */
export const BUILTIN_TEMPLATES: CertificateTemplate[] = CERTIFICATE_DESIGNS.map((design) => ({
  id: `certificate-${design.id}`,
  name: design.name,
  description: design.description,
  orientation: 'landscape',
  art: { kind: 'design', design: design.id },
  signatures: defaultSignatures(design.id),
  builtin: true,
  updatedAt: '2026-11-30T00:00:00.000Z',
}));

function readCustom(): CertificateTemplate[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CertificateTemplate[]) : [];
  } catch {
    return [];
  }
}

function writeCustom(templates: CertificateTemplate[]): void {
  localStorage.setItem(KEY, JSON.stringify(templates));
  window.dispatchEvent(new Event(EVENT));
}

export function getCustomTemplates(): CertificateTemplate[] {
  return readCustom();
}

export function getCertificateTemplates(): CertificateTemplate[] {
  return [...readCustom(), ...BUILTIN_TEMPLATES];
}

export function getCertificateTemplate(id: string | null): CertificateTemplate | null {
  if (!id) return null;
  return getCertificateTemplates().find((template) => template.id === id) ?? null;
}

export function certificateName(id: string | null): string | null {
  return getCertificateTemplate(id)?.name ?? null;
}

export function saveCertificateTemplate(template: CertificateTemplate): CertificateTemplate {
  const saved = { ...template, builtin: false, updatedAt: new Date().toISOString() };
  const all = readCustom();
  const index = all.findIndex((item) => item.id === saved.id);
  if (index >= 0) all[index] = saved;
  else all.unshift(saved);
  writeCustom(all);
  return saved;
}

export function deleteCertificateTemplate(id: string): void {
  writeCustom(readCustom().filter((template) => template.id !== id));
}

/** Copiar é como um modelo da base vira ponto de partida editável. */
export function duplicateCertificateTemplate(id: string): CertificateTemplate | null {
  const source = getCertificateTemplate(id);
  if (!source) return null;
  return saveCertificateTemplate({
    ...JSON.parse(JSON.stringify(source)),
    id: newId('certificate'),
    name: `${source.name} (cópia)`,
    builtin: false,
  });
}

export function newUploadTemplate(fileName: string, url: string): CertificateTemplate {
  return {
    id: newId('certificate'),
    name: fileName.replace(/\.[a-z0-9]+$/i, '') || 'Meu certificado',
    description: 'Arte enviada pela empresa',
    orientation: 'landscape',
    art: { kind: 'upload', url, fileName },
    signatures: [],
    builtin: false,
    updatedAt: new Date().toISOString(),
  };
}

function subscribe(listener: () => void): () => void {
  window.addEventListener(EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}

function snapshot(): string {
  try {
    return localStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
}

export function useCertificateVersion(): string {
  return useSyncExternalStore(subscribe, snapshot, () => '');
}
