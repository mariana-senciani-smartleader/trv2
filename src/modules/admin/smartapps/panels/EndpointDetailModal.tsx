import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, X } from 'lucide-react';
import type { ApiEndpoint, HttpMethod, EndpointStatus, EndpointParam } from '../data';
import styles from './endpointDetailModal.module.css';

interface EndpointDetailModalProps {
  endpoint: ApiEndpoint | null;
  baseUrl: string;
  authHeaderName: string;
  onClose: () => void;
}

type Language = 'curl' | 'javascript' | 'react' | 'vue' | 'node' | 'python';

const LANGUAGES: { id: Language; label: string }[] = [
  { id: 'curl',       label: 'cURL' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'react',      label: 'React' },
  { id: 'vue',        label: 'Vue' },
  { id: 'node',       label: 'Node (axios)' },
  { id: 'python',     label: 'Python' },
];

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

function stripQuotes(s: string) {
  return s.replace(/^"(.*)"$/, '$1');
}

function CodeBlock({ children, language }: { children: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(children).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div className={styles.codeBlock}>
      {language && <span className={styles.codeLang}>{language}</span>}
      <button
        type="button"
        className={`${styles.codeCopy} ${copied ? styles.codeCopySuccess : ''}`}
        onClick={copy}
        aria-label={copied ? 'Copiado' : 'Copiar'}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </button>
      <pre className={styles.codePre}><code>{children}</code></pre>
    </div>
  );
}

/* Interactive query-param table: each row has an input the dev can edit.
   Values feed into the live-updating code snippets below. */
function QueryParamsForm({
  params,
  values,
  onChange,
}: {
  params: EndpointParam[];
  values: Record<string, string>;
  onChange: (name: string, value: string) => void;
}) {
  return (
    <div className={styles.paramsTable}>
      <div className={styles.paramsHeadInteractive}>
        <span>Nome</span>
        <span>Tipo</span>
        <span>Descrição</span>
        <span>Valor</span>
      </div>
      {params.map((p) => (
        <div key={p.name} className={styles.paramsRowInteractive}>
          <span className={styles.paramName}>
            <code>{p.name}</code>
            {p.required && <span className={styles.paramRequired}>obrig.</span>}
          </span>
          <span className={styles.paramType}>
            <code>{p.type}</code>
          </span>
          <span className={styles.paramDesc}>{p.description}</span>
          <input
            type="text"
            className={styles.paramInput}
            placeholder={p.example ? stripQuotes(p.example) : '—'}
            value={values[p.name] ?? ''}
            onChange={(e) => onChange(p.name, e.target.value)}
            aria-label={`Valor de ${p.name}`}
          />
        </div>
      ))}
    </div>
  );
}

function BodyParamsTable({ params }: { params: EndpointParam[] }) {
  return (
    <div className={styles.paramsTable}>
      <div className={styles.paramsHead}>
        <span>Nome</span>
        <span>Tipo</span>
        <span>Descrição</span>
      </div>
      {params.map((p) => (
        <div key={p.name} className={styles.paramsRow}>
          <span className={styles.paramName}>
            <code>{p.name}</code>
            {p.required && <span className={styles.paramRequired}>obrig.</span>}
          </span>
          <span className={styles.paramType}>
            <code>{p.type}</code>
          </span>
          <span className={styles.paramDesc}>
            {p.description}
            {p.example && (
              <span className={styles.paramExample}>
                Exemplo: <code>{p.example}</code>
              </span>
            )}
          </span>
        </div>
      ))}
    </div>
  );
}

/* Build a minimal sample body from the first few top-level body params.
   Nested fields (e.g. "users[].matricula") are grouped under the array root. */
function buildSampleBody(params: EndpointParam[]): string {
  const arrayRoots = new Map<string, Record<string, string>>();
  const flat: Record<string, string> = {};

  for (const p of params) {
    const arrayMatch = p.name.match(/^([a-zA-Z0-9_]+)\[\]\.([a-zA-Z0-9_]+)$/);
    if (arrayMatch) {
      const [, root, field] = arrayMatch;
      if (!arrayRoots.has(root)) arrayRoots.set(root, {});
      if (p.example) arrayRoots.get(root)![field] = p.example;
    } else if (!p.name.includes('.') && !p.name.includes('[')) {
      if (p.example) flat[p.name] = p.example;
    }
  }

  const body: Record<string, unknown> = {};
  for (const [root, fields] of arrayRoots.entries()) {
    body[root] = [
      Object.fromEntries(
        Object.entries(fields).map(([k, v]) => {
          const num = Number(v);
          if (v === 'true' || v === 'false') return [k, v === 'true'];
          if (!Number.isNaN(num) && /^\d+(\.\d+)?$/.test(v)) return [k, num];
          return [k, stripQuotes(v)];
        }),
      ),
    ];
  }
  for (const [k, v] of Object.entries(flat)) {
    const num = Number(v);
    if (v === 'true' || v === 'false') body[k] = v === 'true';
    else if (!Number.isNaN(num) && /^\d+(\.\d+)?$/.test(v)) body[k] = num;
    else body[k] = stripQuotes(v);
  }

  return JSON.stringify(body, null, 2);
}

function buildQueryString(values: Record<string, string>): string {
  const entries = Object.entries(values).filter(([, v]) => v.trim() !== '');
  if (entries.length === 0) return '';
  return '?' + entries.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
}

function buildSnippet(
  lang: Language,
  method: HttpMethod,
  fullUrl: string,
  queryValues: Record<string, string>,
  authHeaderName: string,
  sampleBody: string | null,
): string {
  const qs = buildQueryString(queryValues);
  const urlWithQs = `${fullUrl}${qs}`;
  const authHeader = `${authHeaderName}: Bearer SEU_TOKEN`;
  const hasBody = sampleBody && method !== 'GET';

  const queryEntries = Object.entries(queryValues).filter(([, v]) => v.trim() !== '');

  if (lang === 'curl') {
    const lines = [`curl -X ${method} '${urlWithQs}' \\`, `  -H '${authHeader}'`];
    if (hasBody) {
      lines[lines.length - 1] += ' \\';
      lines.push(`  -H 'Content-Type: application/json' \\`);
      const bodyLines = sampleBody.split('\n');
      lines.push(`  -d '${bodyLines[0]}`);
      for (let i = 1; i < bodyLines.length; i++) {
        lines.push(`     ${bodyLines[i]}${i === bodyLines.length - 1 ? "'" : ''}`);
      }
    }
    return lines.join('\n');
  }

  if (lang === 'javascript') {
    const out: string[] = [];
    if (queryEntries.length > 0) {
      out.push('const params = new URLSearchParams({');
      queryEntries.forEach(([k, v]) => out.push(`  ${k}: '${v}',`));
      out.push('});');
      out.push('');
    }
    const url = queryEntries.length > 0
      ? `\`${fullUrl}?\${params}\``
      : `'${fullUrl}'`;
    out.push(`const response = await fetch(${url}, {`);
    out.push(`  method: '${method}',`);
    out.push(`  headers: {`);
    out.push(`    'Authorization': 'Bearer SEU_TOKEN',`);
    if (hasBody) out.push(`    'Content-Type': 'application/json',`);
    out.push(`  },`);
    if (hasBody) out.push(`  body: JSON.stringify(${sampleBody.replace(/\n/g, '\n  ')}),`);
    out.push(`});`);
    out.push(`const data = await response.json();`);
    return out.join('\n');
  }

  if (lang === 'react') {
    const out: string[] = [];
    const hookName = method === 'GET' ? `useEndpointData` : `useEndpointMutation`;
    out.push(`import { useEffect, useState } from 'react';`);
    out.push('');
    if (method === 'GET') {
      out.push(`export function ${hookName}() {`);
      out.push(`  const [data, setData] = useState(null);`);
      out.push(`  const [loading, setLoading] = useState(true);`);
      out.push('');
      out.push(`  useEffect(() => {`);
      if (queryEntries.length > 0) {
        out.push(`    const params = new URLSearchParams({`);
        queryEntries.forEach(([k, v]) => out.push(`      ${k}: '${v}',`));
        out.push(`    });`);
      }
      const urlExpr = queryEntries.length > 0
        ? `\`${fullUrl}?\${params}\``
        : `'${fullUrl}'`;
      out.push(`    fetch(${urlExpr}, {`);
      out.push(`      headers: { 'Authorization': 'Bearer SEU_TOKEN' },`);
      out.push(`    })`);
      out.push(`      .then((r) => r.json())`);
      out.push(`      .then((json) => { setData(json); setLoading(false); });`);
      out.push(`  }, []);`);
      out.push('');
      out.push(`  return { data, loading };`);
      out.push(`}`);
    } else {
      out.push(`export function ${hookName}() {`);
      out.push(`  const [loading, setLoading] = useState(false);`);
      out.push('');
      out.push(`  async function mutate(payload) {`);
      out.push(`    setLoading(true);`);
      out.push(`    const res = await fetch('${fullUrl}', {`);
      out.push(`      method: '${method}',`);
      out.push(`      headers: {`);
      out.push(`        'Authorization': 'Bearer SEU_TOKEN',`);
      out.push(`        'Content-Type': 'application/json',`);
      out.push(`      },`);
      out.push(`      body: JSON.stringify(payload),`);
      out.push(`    });`);
      out.push(`    setLoading(false);`);
      out.push(`    return res.json();`);
      out.push(`  }`);
      out.push('');
      out.push(`  return { mutate, loading };`);
      out.push(`}`);
      if (sampleBody) {
        out.push('');
        out.push(`// Uso:`);
        out.push(`// const { mutate } = ${hookName}();`);
        out.push(`// await mutate(${sampleBody.split('\n').join('\n//   ')});`);
      }
    }
    return out.join('\n');
  }

  if (lang === 'vue') {
    const out: string[] = [];
    out.push(`<script setup>`);
    out.push(`import { ref, onMounted } from 'vue';`);
    out.push(`import axios from 'axios';`);
    out.push('');
    if (method === 'GET') {
      out.push(`const data = ref(null);`);
      out.push(`const loading = ref(true);`);
      out.push('');
      out.push(`onMounted(async () => {`);
      out.push(`  const res = await axios.get('${fullUrl}', {`);
      out.push(`    headers: { Authorization: 'Bearer SEU_TOKEN' },`);
      if (queryEntries.length > 0) {
        out.push(`    params: {`);
        queryEntries.forEach(([k, v]) => {
          const num = Number(v);
          const val = v === 'true' || v === 'false' ? v
            : !Number.isNaN(num) && /^\d+(\.\d+)?$/.test(v) ? v
            : `'${v}'`;
          out.push(`      ${k}: ${val},`);
        });
        out.push(`    },`);
      }
      out.push(`  });`);
      out.push(`  data.value = res.data;`);
      out.push(`  loading.value = false;`);
      out.push(`});`);
      out.push(`</script>`);
    } else {
      out.push(`const loading = ref(false);`);
      out.push('');
      out.push(`async function mutate(payload) {`);
      out.push(`  loading.value = true;`);
      out.push(`  const { data } = await axios.${method.toLowerCase()}(`);
      out.push(`    '${fullUrl}',`);
      out.push(`    payload,`);
      out.push(`    { headers: { Authorization: 'Bearer SEU_TOKEN' } },`);
      out.push(`  );`);
      out.push(`  loading.value = false;`);
      out.push(`  return data;`);
      out.push(`}`);
      out.push(`</script>`);
      if (sampleBody) {
        out.push('');
        out.push(`<!-- Uso: await mutate(${sampleBody.split('\n').join('\n     ')}) -->`);
      }
    }
    return out.join('\n');
  }

  if (lang === 'python') {
    const out: string[] = [`import requests`, ``];
    if (queryEntries.length > 0) {
      out.push(`params = {`);
      queryEntries.forEach(([k, v]) => {
        const num = Number(v);
        const pyVal = v === 'true' ? 'True'
          : v === 'false' ? 'False'
          : !Number.isNaN(num) && /^\d+(\.\d+)?$/.test(v) ? v
          : `'${v}'`;
        out.push(`    '${k}': ${pyVal},`);
      });
      out.push(`}`);
      out.push('');
    }
    if (hasBody) {
      out.push(`payload = ${sampleBody.replace(/true/g, 'True').replace(/false/g, 'False').replace(/null/g, 'None')}`);
      out.push('');
    }
    const args = [
      `    '${fullUrl}'`,
      `    headers={'Authorization': 'Bearer SEU_TOKEN'}`,
    ];
    if (queryEntries.length > 0) args.push(`    params=params`);
    if (hasBody) args.push(`    json=payload`);
    const methodLower = method.toLowerCase();
    out.push(`response = requests.${methodLower}(`);
    out.push(args.join(',\n'));
    out.push(`)`);
    out.push(`data = response.json()`);
    return out.join('\n');
  }

  /* node (axios) */
  const out: string[] = [`const axios = require('axios');`, ``];
  const methodLower = method.toLowerCase();
  out.push(`const { data } = await axios.${methodLower}(`);
  out.push(`  '${fullUrl}',`);
  if (hasBody) {
    out.push(`  ${sampleBody.replace(/\n/g, '\n  ')},`);
  }
  out.push(`  {`);
  out.push(`    headers: { 'Authorization': 'Bearer SEU_TOKEN' },`);
  if (queryEntries.length > 0) {
    out.push(`    params: {`);
    queryEntries.forEach(([k, v]) => out.push(`      ${k}: '${v}',`));
    out.push(`    },`);
  }
  out.push(`  },`);
  out.push(`);`);
  return out.join('\n');
}

export default function EndpointDetailModal({
  endpoint,
  baseUrl,
  authHeaderName,
  onClose,
}: EndpointDetailModalProps) {
  const [closing, setClosing] = useState(false);
  const [paramValues, setParamValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    endpoint?.docs?.queryParams?.forEach((p) => {
      if (p.example) init[p.name] = stripQuotes(p.example);
    });
    return init;
  });
  const [activeLang, setActiveLang] = useState<Language>('curl');
  const [canScrollDown, setCanScrollDown] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);

  const checkScroll = useCallback(() => {
    const el = bodyRef.current;
    if (!el) { setCanScrollDown(false); return; }
    setCanScrollDown(el.scrollTop + el.clientHeight < el.scrollHeight - 2);
  }, []);

  const handleClose = useCallback(() => {
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      onClose();
    }, 250);
  }, [onClose]);

  /* Recompute scroll fade when the body content changes (endpoint swap,
     language tab, param edits that grow snippet height) */
  useEffect(() => {
    if (!endpoint) return;
    const el = bodyRef.current;
    if (el) el.scrollTop = 0;
    requestAnimationFrame(checkScroll);
  }, [endpoint, activeLang, paramValues, checkScroll]);

  useEffect(() => {
    if (!endpoint) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') handleClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [endpoint, handleClose]);

  const fullUrl = useMemo(
    () => (endpoint ? `${baseUrl.replace(/\/$/, '')}${endpoint.path}` : ''),
    [endpoint, baseUrl],
  );

  const sampleBody = useMemo(() => {
    if (!endpoint?.docs?.requestBody) return null;
    return buildSampleBody(endpoint.docs.requestBody);
  }, [endpoint]);

  const snippet = useMemo(() => {
    if (!endpoint) return '';
    return buildSnippet(activeLang, endpoint.method, fullUrl, paramValues, authHeaderName, sampleBody);
  }, [endpoint, activeLang, fullUrl, paramValues, authHeaderName, sampleBody]);

  const previewUrl = useMemo(() => {
    if (!endpoint) return '';
    return `${fullUrl}${buildQueryString(paramValues)}`;
  }, [endpoint, fullUrl, paramValues]);

  if (!endpoint) return null;

  const docs = endpoint.docs;

  function setParam(name: string, value: string) {
    setParamValues((prev) => ({ ...prev, [name]: value }));
  }

  return createPortal(
    <div
      className={`${styles.overlay} ${closing ? styles.overlayClosing : ''}`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="endpoint-modal-title"
    >
      <div
        className={`${styles.modal} ${closing ? styles.modalClosing : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.header}>
          <div className={styles.headerTop}>
            <span className={`${styles.methodBadge} ${METHOD_CLASS[endpoint.method]}`}>
              {endpoint.method}
            </span>
            <code className={styles.pathTitle} id="endpoint-modal-title">{endpoint.path}</code>
            <span className={`${styles.statusChip} ${STATUS_CLASS[endpoint.status]}`}>
              <span className={styles.statusDot} /> {STATUS_LABEL[endpoint.status]}
            </span>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={handleClose}
              aria-label="Fechar"
            >
              <X size={18} />
            </button>
          </div>
          <p className={styles.description}>
            {docs?.summary ?? endpoint.description}
          </p>
          {docs?.notes && (
            <div className={styles.notesBanner}>{docs.notes}</div>
          )}
        </header>

        <div className={styles.body} ref={bodyRef} onScroll={checkScroll}>
          {/* URL preview */}
          <section className={styles.section}>
            <h4 className={styles.sectionTitle}>URL da chamada</h4>
            <CodeBlock>{previewUrl}</CodeBlock>
          </section>

          {/* Query params — interactive */}
          {docs?.queryParams && docs.queryParams.length > 0 && (
            <section className={styles.section}>
              <h4 className={styles.sectionTitle}>Parâmetros de query · edite os valores</h4>
              <QueryParamsForm
                params={docs.queryParams}
                values={paramValues}
                onChange={setParam}
              />
            </section>
          )}

          {/* Body params — reference only */}
          {docs?.requestBody && docs.requestBody.length > 0 && (
            <section className={styles.section}>
              <h4 className={styles.sectionTitle}>Corpo da requisição</h4>
              <BodyParamsTable params={docs.requestBody} />
            </section>
          )}

          {/* Interactive code snippets */}
          <section className={styles.section}>
            <div className={styles.snippetHead}>
              <h4 className={styles.sectionTitle}>Código pronto</h4>
              <div className={styles.langTabs} role="tablist">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    role="tab"
                    aria-selected={activeLang === l.id}
                    className={`${styles.langTab} ${activeLang === l.id ? styles.langTabActive : ''}`}
                    onClick={() => setActiveLang(l.id)}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
            <CodeBlock
              language={
                activeLang === 'curl' ? 'bash'
                : activeLang === 'react' ? 'jsx'
                : activeLang === 'vue' ? 'vue'
                : activeLang === 'node' ? 'javascript'
                : activeLang
              }
            >
              {snippet}
            </CodeBlock>
          </section>

          {/* Response example */}
          {docs?.responseExample && (
            <section className={styles.section}>
              <h4 className={styles.sectionTitle}>Exemplo de resposta · 200 OK</h4>
              <CodeBlock language="json">{docs.responseExample}</CodeBlock>
            </section>
          )}

          {/* Rate limit + status codes */}
          <div className={styles.metaGrid}>
            {docs?.rateLimit && (
              <section className={styles.metaCard}>
                <h4 className={styles.metaTitle}>Rate limit</h4>
                <p className={styles.metaValue}>{docs.rateLimit}</p>
              </section>
            )}
            {docs?.statusCodes && docs.statusCodes.length > 0 && (
              <section className={styles.metaCardWide}>
                <h4 className={styles.metaTitle}>Códigos de resposta</h4>
                <ul className={styles.statusCodeList}>
                  {docs.statusCodes.map((sc) => (
                    <li key={sc.code}>
                      <code className={styles.statusCodeCode}>{sc.code}</code>
                      <span>{sc.meaning}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>

        <div
          className={`${styles.scrollFade} ${canScrollDown ? styles.scrollFadeVisible : ''}`}
          aria-hidden="true"
        />
      </div>
    </div>,
    document.body,
  );
}
