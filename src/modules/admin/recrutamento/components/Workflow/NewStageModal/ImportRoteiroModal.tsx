import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Badge, Button, Icon, Input } from '@smartleader/ui';
import type { RoteiroTopic } from '../../../data/workflows';
import {
  countQuestions,
  countTopics,
  getRoteiroTemplates,
  instantiateRoteiroTopics,
} from '../../../data/roteiro-templates';
import styles from './ImportRoteiroModal.module.css';

export interface ImportRoteiroResult {
  sourceId: string;
  sourceName: string;
  topics: RoteiroTopic[];
}

export interface ImportRoteiroModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (result: ImportRoteiroResult) => void;
}

/* Modal "Importar roteiro" (Figma 117-16468) · shell self-contained espelhando
   o NewStageModal. Lista de roteiros prontos (mock · data/roteiro-templates) à
   esquerda + preview de tópicos/perguntas do selecionado à direita. Ao abrir,
   o 1º roteiro vem selecionado. */
export function ImportRoteiroModal({ open, onClose, onImport }: ImportRoteiroModalProps) {
  const templates = getRoteiroTemplates();
  const [selectedId, setSelectedId] = useState('');
  const [search, setSearch] = useState('');
  const [prevOpen, setPrevOpen] = useState(false);

  /* Reset ao abrir · "adjusting state during render" (sem effect · evita o
     anti-pattern set-state-in-effect · invariante #10). Pré-seleciona o 1º
     roteiro + limpa a busca toda vez que o modal abre. */
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setSelectedId(templates[0]?.id ?? '');
      setSearch('');
    }
  }

  /* Escape fecha (stopPropagation pra não vazar pro modal de baixo). */
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return templates;
    return templates.filter((t) => t.name.toLowerCase().includes(q));
  }, [templates, search]);

  const selected = templates.find((t) => t.id === selectedId) ?? null;

  if (!open || typeof document === 'undefined') return null;

  function handleImport() {
    if (!selected) return;
    onImport({
      sourceId: selected.id,
      sourceName: selected.name,
      topics: instantiateRoteiroTopics(selected.topics),
    });
  }

  return createPortal(
    <div className={styles.overlay} onClick={onClose} role="presentation">
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Importar roteiro"
      >
        <header className={styles.header}>
          <span className={styles.title}>Importar roteiro</span>
          <span className={styles.subtitle}>
            Selecione um roteiro abaixo que você queira importar
          </span>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Fechar"
          >
            <Icon name="x-close" size={24} />
          </button>
        </header>

        <div className={styles.body}>
          {/* ─── Esquerda · lista de roteiros ─── */}
          <div className={styles.listCol}>
            <span className={styles.listTitle}>Roteiros</span>
            <Input
              id="import-roteiro-search"
              value={search}
              placeholder="Pesquisar roteiro..."
              iconLeading={<Icon name="search-md" size={20} />}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div
              className={styles.list}
              role="radiogroup"
              aria-label="Roteiros disponíveis"
            >
              {filtered.length === 0 ? (
                <p className={styles.listEmpty}>Nenhum roteiro encontrado</p>
              ) : (
                filtered.map((t) => {
                  const isSel = t.id === selectedId;
                  return (
                    <button
                      type="button"
                      key={t.id}
                      role="radio"
                      aria-checked={isSel}
                      className={styles.item}
                      data-selected={isSel || undefined}
                      onClick={() => setSelectedId(t.id)}
                    >
                      <span className={styles.itemIcon} aria-hidden="true">
                        <Icon name="file-02" size={16} />
                      </span>
                      <span className={styles.itemText}>
                        <span className={styles.itemName}>{t.name}</span>
                        <span className={styles.itemMeta}>
                          {countTopics(t.topics)} tópicos • {countQuestions(t.topics)} perguntas
                        </span>
                      </span>
                      <span
                        className={styles.radio}
                        data-checked={isSel || undefined}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* ─── Direita · preview do roteiro selecionado ─── */}
          <div className={styles.previewCol}>
            {selected ? (
              selected.topics.map((topic) => (
                <div key={topic.id} className={styles.topicCard}>
                  <div className={styles.topicHeader}>
                    <span className={styles.topicName}>{topic.title}</span>
                    <Badge color="gray" size="sm">
                      {countQuestions([topic])} perguntas
                    </Badge>
                  </div>
                  <div className={styles.questions}>
                    {topic.questions.map((q, i) => (
                      <div key={q.id} className={styles.qRow}>
                        <span className={styles.qNum}>{i + 1}</span>
                        <span className={styles.qText}>{q.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <p className={styles.listEmpty}>Selecione um roteiro para visualizar</p>
            )}
          </div>
        </div>

        <footer className={styles.footer}>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            iconLeading={<Icon name="download-01" size={20} />}
            disabled={!selected}
            onClick={handleImport}
          >
            Importar roteiro
          </Button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
