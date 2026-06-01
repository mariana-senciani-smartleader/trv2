import { useState, useMemo, useEffect } from 'react';
import { Modal, Button, Icon } from '@smartleader/ui';
import { Check, Clock, ExternalLink } from 'lucide-react';
import { StepFrame } from '../player/StepFrame';
import type { OnboardingStepProps, TrainingItem } from '../types';
import styles from './training.module.css';

interface TrainingValue {
  doneIds: string[];
  completedAt: string | null;
}

interface TrainingStepProps extends OnboardingStepProps<TrainingValue> {
  items: TrainingItem[];
  stepNumber?: number;
  totalSteps?: number;
}

/* TrainingStep · usado em custom steps de kind 'training'.
   Lista de treinamentos · colaborador clica em um · abre modal placeholder
   (dev integra com módulo Treinamento existente) · botão "Realizar" marca
   como done. Avança quando todos done. */
export function TrainingStep({
  content,
  value,
  onChange,
  onComplete,
  items,
  stepNumber = 1,
  totalSteps = 1,
}: TrainingStepProps) {
  const [done, setDone] = useState<Set<string>>(
    () => new Set(value?.doneIds ?? []),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    onChange({
      doneIds: Array.from(done),
      completedAt: null,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const total = items.length;
  const completedCount = useMemo(
    () => items.filter((it) => done.has(it.id)).length,
    [items, done],
  );
  const allDone = total > 0 && completedCount === total;
  const progressPct = total === 0 ? 0 : Math.round((completedCount / total) * 100);
  const selected = useMemo(
    () => items.find((it) => it.id === selectedId) ?? null,
    [items, selectedId],
  );

  function handleContinue() {
    onComplete({
      doneIds: Array.from(done),
      completedAt: new Date().toISOString(),
    });
  }

  function handleRealizar() {
    if (!selectedId) return;
    setDone((prev) => {
      const next = new Set(prev);
      next.add(selectedId);
      return next;
    });
    setSelectedId(null);
  }

  return (
    <StepFrame
      stepNumber={stepNumber}
      totalSteps={totalSteps}
      title={content.title}
      body={content.body}
      onContinue={handleContinue}
      continueDisabled={!allDone}
      continueLabel={allDone ? 'Continuar' : `Faltam ${total - completedCount}`}
    >
      <div className={styles.progress}>
        <span className={styles.progressLabel}>
          {completedCount} de {total} concluídos
        </span>
        <div className={styles.progressTrack}>
          <div
            className={styles.progressFill}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <ul className={styles.list} role="list">
        {items.map((item, idx) => {
          const isDone = done.has(item.id);
          return (
            <li key={item.id}>
              <button
                type="button"
                className={`${styles.item} ${isDone ? styles.itemDone : ''}`}
                onClick={() => setSelectedId(item.id)}
              >
                <span
                  className={`${styles.indicator} ${isDone ? styles.indicatorDone : ''}`}
                  aria-hidden="true"
                >
                  {isDone ? (
                    <Check size={16} strokeWidth={3} />
                  ) : (
                    String(idx + 1).padStart(2, '0')
                  )}
                </span>
                <span className={styles.info}>
                  <p className={styles.title}>{item.title}</p>
                  {item.description && (
                    <p className={styles.desc}>{item.description}</p>
                  )}
                </span>
                <span className={styles.action}>
                  {item.durationMin && (
                    <span className={styles.duration}>
                      <Clock size={11} strokeWidth={2} style={{ verticalAlign: 'text-bottom' }} />{' '}
                      {item.durationMin}min
                    </span>
                  )}
                  <ExternalLink size={14} strokeWidth={2} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <Modal
        open={selected !== null}
        onClose={() => setSelectedId(null)}
        title={selected?.title ?? ''}
        size="lg"
        maxHeight="85vh"
        actions={
          <>
            <Button variant="secondary" onClick={() => setSelectedId(null)}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              iconLeading={<Icon name="play" size={14} />}
              onClick={handleRealizar}
            >
              Realizar treinamento
            </Button>
          </>
        }
      >
        {selected && (
          <>
            {/* Hero · gradient cosmic com Play e match (referência preview-treinamento atual) */}
            <div className={styles.detailHero}>
              <span className={styles.detailMatch}>97% Match</span>
              <button
                type="button"
                className={styles.playBtnLarge}
                onClick={handleRealizar}
                aria-label="Iniciar treinamento"
              >
                <Icon name="play" size={14} />
                Play
              </button>
            </div>

            <div className={styles.detailMetaRow}>
              <span className={styles.detailMetaItem}>2024 · {Math.max(1, Math.ceil((selected.durationMin ?? 12) / 12))} módulos</span>
              <span className={styles.detailMetaSep} aria-hidden="true" />
              {selected.durationMin && (
                <span className={styles.detailMetaItem}>
                  <Clock size={11} strokeWidth={2} /> {selected.durationMin} min
                </span>
              )}
            </div>

            <div className={styles.detailTagRow}>
              <span className={styles.detailTag}>Liderança</span>
              <span className={styles.detailTag}>Gestão</span>
              <span className={styles.detailTag}>Cultura</span>
            </div>

            <p className={styles.detailDesc}>
              {selected.description ??
                'Conteúdo do módulo de Treinamento da Smartleader · contexto pra começar bem, ' +
                  'pratique no seu ritmo. Ao finalizar, volta aqui pra seguir pro próximo item da sua trilha.'}
            </p>

            <section className={styles.contentSection}>
              <header className={styles.contentHeader}>
                <h3 className={styles.contentTitle}>Conteúdo</h3>
                <span className={styles.contentDropdown}>Módulo 1 · ▾</span>
              </header>

              <div className={styles.contentModule}>
                <div className={styles.moduleHeader}>
                  <span className={styles.moduleLabel}>Módulo 1 · Completo</span>
                </div>
                {[
                  { id: 'm1-1', title: 'Definindo valores e propósito', duration: '20min' },
                  { id: 'm1-2', title: 'Engajamento e pertencimento', duration: '25min' },
                ].map((row) => (
                  <div key={row.id} className={styles.moduleRow}>
                    <div className={styles.moduleRowInfo}>
                      <span className={styles.moduleRowDot} aria-hidden="true" />
                      <div className={styles.moduleRowText}>
                        <p className={styles.moduleRowTitle}>{row.title}</p>
                        <span className={styles.moduleRowMeta}>Liderança · gestão</span>
                      </div>
                    </div>
                    <span className={styles.moduleRowStatus}>
                      <Check size={12} strokeWidth={2.4} />
                      Pronto · {row.duration}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <div className={styles.placeholderNote}>
              <span className={styles.placeholderNoteTitle}>TODO · dev integration</span>
              <p className={styles.placeholderNoteBody}>
                Ao clicar em "Realizar treinamento", abrir a janela full do módulo Treinamento
                existente passando o ID do treinamento ({selected.id}). Nesta entrega o click
                apenas marca como concluído pra demonstrar o fluxo do onboarding.
              </p>
            </div>
          </>
        )}
      </Modal>
    </StepFrame>
  );
}

export default TrainingStep;
