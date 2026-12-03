import type { CertificateDesignId } from '../../types';
import type { CertificateContent } from './certificateContent';
import styles from './certificates.module.css';

/**
 * Base de certificados · cinco desenhos em SVG, sem arquivo externo.
 *
 * As cores são atributos do SVG de propósito: o certificado é um documento
 * impresso, com paleta própria, que não muda com o tema do app (mesma exceção
 * do preview de e-mail em design-system/tokens.md). A tipografia vem do token
 * pela classe `art`, então segue a fonte escolhida pelo usuário.
 */

/** SVG não quebra linha · títulos longos entram cortados na arte. */
function fit(value: string, max: number): string {
  return value.length <= max ? value : `${value.slice(0, max - 1).trimEnd()}…`;
}

interface DesignProps {
  content: CertificateContent;
}

/* ── 1 · Clássico ───────────────────────────────────────────────────────── */
function ClassicDesign({ content }: DesignProps) {
  return (
    <svg className={styles.art} viewBox="0 0 1000 707" role="img" aria-label="Modelo de certificado Clássico">
      <rect width="1000" height="707" fill="#fdfaf3" />
      <rect x="26" y="26" width="948" height="655" fill="none" stroke="#123a5e" strokeWidth="3" />
      <rect x="40" y="40" width="920" height="627" fill="none" stroke="#c9a227" strokeWidth="1.5" />
      <text x="500" y="128" textAnchor="middle" fontSize="20" letterSpacing="7" fill="#c9a227">
        {content.company.toUpperCase()}
      </text>
      <text x="500" y="200" textAnchor="middle" fontSize="54" letterSpacing="10" fontWeight="700" fill="#123a5e">
        CERTIFICADO
      </text>
      <text x="500" y="236" textAnchor="middle" fontSize="19" letterSpacing="6" fill="#5b7897">
        DE CONCLUSÃO
      </text>
      <line x1="430" y1="262" x2="570" y2="262" stroke="#c9a227" strokeWidth="2" />
      <text x="500" y="320" textAnchor="middle" fontSize="19" fill="#5b7897">
        Certificamos que
      </text>
      <text x="500" y="382" textAnchor="middle" fontSize="44" fontWeight="700" fill="#123a5e">
        {fit(content.learnerName, 36)}
      </text>
      <line x1="250" y1="402" x2="750" y2="402" stroke="#dcd3bd" strokeWidth="1.5" />
      <text x="500" y="440" textAnchor="middle" fontSize="19" fill="#5b7897">
        concluiu o curso
      </text>
      <text x="500" y="478" textAnchor="middle" fontSize="24" fontWeight="600" fill="#123a5e">
        {fit(content.courseTitle, 54)}
      </text>
      <text x="500" y="516" textAnchor="middle" fontSize="17" fill="#8a9bb0">
        Carga horária de {content.duration} · {content.date}
      </text>
      <circle cx="878" cy="600" r="44" fill="none" stroke="#c9a227" strokeWidth="2" />
      <circle cx="878" cy="600" r="35" fill="#c9a227" opacity="0.12" />
      <text x="878" y="595" textAnchor="middle" fontSize="13" letterSpacing="2" fill="#c9a227">
        SELO
      </text>
      <text x="878" y="614" textAnchor="middle" fontSize="13" letterSpacing="2" fill="#c9a227">
        OFICIAL
      </text>
    </svg>
  );
}

/* ── 2 · Gradiente ──────────────────────────────────────────────────────── */
function GradientDesign({ content }: DesignProps) {
  return (
    <svg className={styles.art} viewBox="0 0 1000 707" role="img" aria-label="Modelo de certificado Gradiente">
      <defs>
        <linearGradient id="cert-gradient-band" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4f46e5" />
          <stop offset="55%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#db2777" />
        </linearGradient>
      </defs>
      <rect width="1000" height="707" fill="#ffffff" />
      <path d="M0 0H1000V118L0 206Z" fill="url(#cert-gradient-band)" />
      <path d="M0 707H1000V652L0 620Z" fill="url(#cert-gradient-band)" opacity="0.18" />
      <text x="70" y="78" fontSize="21" letterSpacing="5" fontWeight="600" fill="#ffffff">
        {content.company.toUpperCase()}
      </text>
      <text x="70" y="298" fontSize="66" fontWeight="700" fill="#17123b">
        Certificado
      </text>
      <text x="70" y="338" fontSize="20" letterSpacing="4" fill="#7c3aed">
        DE CONCLUSÃO
      </text>
      <text x="70" y="418" fontSize="18" fill="#6b7280">
        Certificamos que
      </text>
      <text x="70" y="470" fontSize="40" fontWeight="700" fill="#17123b">
        {fit(content.learnerName, 34)}
      </text>
      <text x="70" y="512" fontSize="18" fill="#6b7280">
        concluiu o curso
      </text>
      <text x="70" y="548" fontSize="23" fontWeight="600" fill="#4f46e5">
        {fit(content.courseTitle, 50)}
      </text>
      <rect x="70" y="572" width="54" height="4" rx="2" fill="#db2777" />
      <text x="70" y="606" fontSize="16" fill="#9ca3af">
        Carga horária de {content.duration} · {content.date}
      </text>
    </svg>
  );
}

/* ── 3 · Minimalista ────────────────────────────────────────────────────── */
function MinimalDesign({ content }: DesignProps) {
  return (
    <svg className={styles.art} viewBox="0 0 1000 707" role="img" aria-label="Modelo de certificado Minimalista">
      <rect width="1000" height="707" fill="#ffffff" />
      <rect x="0" y="0" width="12" height="707" fill="#047857" />
      <text x="92" y="104" fontSize="17" letterSpacing="6" fill="#9ca3af">
        {content.company.toUpperCase()}
      </text>
      <text x="92" y="252" fontSize="46" fontWeight="300" letterSpacing="2" fill="#111827">
        Certificado de conclusão
      </text>
      <line x1="92" y1="290" x2="320" y2="290" stroke="#047857" strokeWidth="2" />
      <text x="92" y="372" fontSize="17" fill="#6b7280">
        Certificamos que
      </text>
      <text x="92" y="428" fontSize="42" fontWeight="600" fill="#111827">
        {fit(content.learnerName, 34)}
      </text>
      <text x="92" y="474" fontSize="17" fill="#6b7280">
        concluiu o curso
      </text>
      <text x="92" y="512" fontSize="22" fontWeight="500" fill="#047857">
        {fit(content.courseTitle, 52)}
      </text>
      <text x="92" y="570" fontSize="15" fill="#9ca3af">
        Carga horária de {content.duration}
      </text>
      <text x="92" y="596" fontSize="15" fill="#9ca3af">
        Emitido em {content.date}
      </text>
    </svg>
  );
}

/* ── 4 · Geométrico ─────────────────────────────────────────────────────── */
function GeometricDesign({ content }: DesignProps) {
  return (
    <svg className={styles.art} viewBox="0 0 1000 707" role="img" aria-label="Modelo de certificado Geométrico">
      <rect width="1000" height="707" fill="#fffdf8" />
      <circle cx="78" cy="74" r="104" fill="#f97316" opacity="0.18" />
      <circle cx="168" cy="40" r="56" fill="#0ea5e9" opacity="0.22" />
      <path d="M1000 0V190C890 170 862 78 1000 0Z" fill="#14b8a6" opacity="0.25" />
      <circle cx="930" cy="640" r="92" fill="#f59e0b" opacity="0.2" />
      <rect x="18" y="612" width="150" height="150" rx="30" fill="#6366f1" opacity="0.16" />
      <text x="500" y="168" textAnchor="middle" fontSize="18" letterSpacing="6" fill="#64748b">
        {content.company.toUpperCase()}
      </text>
      <text x="500" y="248" textAnchor="middle" fontSize="56" fontWeight="700" fill="#0f172a">
        Certificado
      </text>
      <rect x="452" y="272" width="96" height="6" rx="3" fill="#f97316" />
      <text x="500" y="340" textAnchor="middle" fontSize="18" fill="#64748b">
        Certificamos que
      </text>
      <text x="500" y="398" textAnchor="middle" fontSize="42" fontWeight="700" fill="#0f172a">
        {fit(content.learnerName, 34)}
      </text>
      <text x="500" y="442" textAnchor="middle" fontSize="18" fill="#64748b">
        concluiu o curso
      </text>
      <text x="500" y="482" textAnchor="middle" fontSize="23" fontWeight="600" fill="#0ea5e9">
        {fit(content.courseTitle, 50)}
      </text>
      <text x="500" y="522" textAnchor="middle" fontSize="16" fill="#94a3b8">
        Carga horária de {content.duration} · {content.date}
      </text>
    </svg>
  );
}

/* ── 5 · Midnight ───────────────────────────────────────────────────────── */
function MidnightDesign({ content }: DesignProps) {
  return (
    <svg className={styles.art} viewBox="0 0 1000 707" role="img" aria-label="Modelo de certificado Midnight">
      <defs>
        <linearGradient id="cert-midnight-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#111c2e" />
          <stop offset="100%" stopColor="#0a0f1a" />
        </linearGradient>
        <linearGradient id="cert-midnight-gold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#b8860b" />
          <stop offset="50%" stopColor="#f0d78c" />
          <stop offset="100%" stopColor="#b8860b" />
        </linearGradient>
      </defs>
      <rect width="1000" height="707" fill="url(#cert-midnight-bg)" />
      <rect x="32" y="32" width="936" height="643" fill="none" stroke="url(#cert-midnight-gold)" strokeWidth="2" />
      <path d="M32 32H140M32 32V140" stroke="#f0d78c" strokeWidth="6" />
      <path d="M968 675H860M968 675V567" stroke="#f0d78c" strokeWidth="6" />
      <text x="500" y="140" textAnchor="middle" fontSize="18" letterSpacing="8" fill="#8a9bb8">
        {content.company.toUpperCase()}
      </text>
      <text x="500" y="222" textAnchor="middle" fontSize="52" letterSpacing="8" fontWeight="700" fill="url(#cert-midnight-gold)">
        CERTIFICADO
      </text>
      <text x="500" y="258" textAnchor="middle" fontSize="17" letterSpacing="5" fill="#8a9bb8">
        DE CONCLUSÃO
      </text>
      <text x="500" y="336" textAnchor="middle" fontSize="18" fill="#8a9bb8">
        Certificamos que
      </text>
      <text x="500" y="396" textAnchor="middle" fontSize="42" fontWeight="700" fill="#f5f7fb">
        {fit(content.learnerName, 34)}
      </text>
      <line x1="300" y1="418" x2="700" y2="418" stroke="#2c3a52" strokeWidth="1.5" />
      <text x="500" y="456" textAnchor="middle" fontSize="18" fill="#8a9bb8">
        concluiu o curso
      </text>
      <text x="500" y="494" textAnchor="middle" fontSize="23" fontWeight="600" fill="#f0d78c">
        {fit(content.courseTitle, 50)}
      </text>
      <text x="500" y="532" textAnchor="middle" fontSize="16" fill="#6f7f99">
        Carga horária de {content.duration} · {content.date}
      </text>
    </svg>
  );
}

const DESIGN_COMPONENTS: Record<CertificateDesignId, (props: DesignProps) => React.ReactElement> = {
  classic: ClassicDesign,
  gradient: GradientDesign,
  minimal: MinimalDesign,
  geometric: GeometricDesign,
  midnight: MidnightDesign,
};

export function CertificateDesign({ design, content }: { design: CertificateDesignId; content: CertificateContent }) {
  const Design = DESIGN_COMPONENTS[design];
  return <Design content={content} />;
}
