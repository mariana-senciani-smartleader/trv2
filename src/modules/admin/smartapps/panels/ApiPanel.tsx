import { useState } from 'react';
import { Check, ChevronRight, Copy, Eye, EyeOff, Globe, KeyRound } from 'lucide-react';
import type { ApiConfig, ApiEndpoint, EndpointStatus, HttpMethod } from '../data';
import EndpointDetailModal from './EndpointDetailModal';
import styles from './apiPanel.module.css';

interface ApiPanelProps {
  apiConfig: ApiConfig;
}

const METHOD_CLASS: Record<HttpMethod, string> = {
  GET:    styles.methodGet,
  POST:   styles.methodPost,
  PUT:    styles.methodPut,
  PATCH:  styles.methodPatch,
  DELETE: styles.methodDelete,
};

const STATUS_LABEL: Record<EndpointStatus, string> = {
  active:   'Operacional',
  degraded: 'Instabilidade',
  down:     'Indisponível',
};

const STATUS_CLASS: Record<EndpointStatus, string> = {
  active:   styles.statusActive,
  degraded: styles.statusDegraded,
  down:     styles.statusDown,
};

function formatRelative(iso: string | null): string {
  if (!iso) return 'Nunca chamado';
  const diffMs = Date.now() - new Date(iso).getTime();
  if (diffMs < 0) return 'agora';
  const min = Math.floor(diffMs / 60_000);
  if (min < 1) return 'há instantes';
  if (min < 60) return `há ${min} min`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `há ${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `há ${days}d`;
}

function CopyableField({ value, masked }: { value: string; masked?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [revealed, setRevealed] = useState(!masked);

  function copy() {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div className={styles.copyableField}>
      <code className={styles.copyableValue}>
        {revealed ? value : '•'.repeat(Math.min(value.length, 24))}
      </code>
      <div className={styles.copyableActions}>
        {masked && (
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => setRevealed((r) => !r)}
            aria-label={revealed ? 'Ocultar' : 'Revelar'}
          >
            {revealed ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
        <button
          type="button"
          className={`${styles.iconButton} ${copied ? styles.iconButtonSuccess : ''}`}
          onClick={copy}
          aria-label={copied ? 'Copiado' : 'Copiar'}
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>
    </div>
  );
}

function EndpointRow({
  endpoint,
  onClick,
}: {
  endpoint: ApiEndpoint;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={styles.endpointRow}
      onClick={onClick}
      aria-label={`Ver detalhes de ${endpoint.method} ${endpoint.path}`}
    >
      <span className={`${styles.statusDot} ${STATUS_CLASS[endpoint.status]}`} aria-label={STATUS_LABEL[endpoint.status]} />
      <span className={`${styles.methodBadge} ${METHOD_CLASS[endpoint.method]}`}>{endpoint.method}</span>
      <code className={styles.endpointPath}>{endpoint.path}</code>
      <span className={styles.endpointDescription}>{endpoint.description}</span>
      <span className={styles.endpointLastCall}>{formatRelative(endpoint.lastCalledAt)}</span>
      <ChevronRight size={16} className={styles.endpointChevron} aria-hidden="true" />
    </button>
  );
}

export default function ApiPanel({ apiConfig }: ApiPanelProps) {
  const [selectedEndpoint, setSelectedEndpoint] = useState<ApiEndpoint | null>(null);

  return (
    <div className={styles.panel}>
      {/* Base URL + Auth side by side */}
      <div className={styles.twoColumnGrid}>
        <section className={styles.configCard}>
          <header className={styles.configHeader}>
            <div className={styles.configIconWrap}>
              <Globe size={18} strokeWidth={2} />
            </div>
            <div>
              <h3 className={styles.configTitle}>Base URL</h3>
              <p className={styles.configSubtitle}>Endpoint raiz para todas as chamadas</p>
            </div>
          </header>
          <CopyableField value={apiConfig.baseUrl} />
        </section>

        <section className={styles.configCard}>
          <header className={styles.configHeader}>
            <div className={styles.configIconWrap}>
              <KeyRound size={18} strokeWidth={2} />
            </div>
            <div>
              <h3 className={styles.configTitle}>Autenticação</h3>
              <p className={styles.configSubtitle}>
                {apiConfig.authType === 'bearer' ? 'Bearer token' : 'API Key'} no header{' '}
                <code className={styles.inlineCode}>{apiConfig.authHeaderName}</code>
              </p>
            </div>
          </header>
          <CopyableField value={apiConfig.tokenMasked} masked />
        </section>
      </div>

      {/* Endpoints list */}
      <section className={styles.endpointsCard}>
        <header className={styles.endpointsHeader}>
          <div>
            <h3 className={styles.configTitle}>Endpoints disponíveis</h3>
            <p className={styles.configSubtitle}>
              {apiConfig.endpoints.length} rotas — cada relatório do Smartleader tem uma rota dedicada
            </p>
          </div>
          <div className={styles.statusLegend} aria-label="Legenda de status dos endpoints">
            <span className={styles.statusLegendItem}>
              <span className={`${styles.statusLegendDot} ${styles.statusActive}`} />
              Operacional
            </span>
            <span className={styles.statusLegendItem}>
              <span className={`${styles.statusLegendDot} ${styles.statusDegraded}`} />
              Instabilidade
            </span>
            <span className={styles.statusLegendItem}>
              <span className={`${styles.statusLegendDot} ${styles.statusDown}`} />
              Indisponível
            </span>
          </div>
        </header>
        <div className={styles.endpointsList}>
          {apiConfig.endpoints.map((ep) => (
            <EndpointRow
              key={ep.id}
              endpoint={ep}
              onClick={() => setSelectedEndpoint(ep)}
            />
          ))}
        </div>
      </section>

      <EndpointDetailModal
        key={selectedEndpoint?.id ?? 'closed'}
        endpoint={selectedEndpoint}
        baseUrl={apiConfig.baseUrl}
        authHeaderName={apiConfig.authHeaderName}
        onClose={() => setSelectedEndpoint(null)}
      />
    </div>
  );
}
