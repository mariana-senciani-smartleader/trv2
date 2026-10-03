import { useState } from 'react';
import { Button, CharCounter, Modal, Select } from '@smartleader/ui';
import type { ConfidenceLevel, KeyResult, KrConfidence } from '../../types';
import {
  CONFIDENCE_JUSTIFICATION_MAX,
  CONFIDENCE_OPTIONS,
  confidenceOption,
  rejectJustificationReason,
} from '../../logic/confidence';
import { justificationHint } from '../../logic/justification';
import { useMetas } from '../../../../../hooks/useMetas';
import { useMetasViewProfile } from '../../../../../hooks/useMetasViewProfile';
import { currentUserName } from '../../logic/visibility';
import styles from '../../styles/confidence.module.css';
import formStyles from '../../styles/forms.module.css';

interface KrConfidenceModalProps {
  open: boolean;
  onClose: () => void;
  kr: KeyResult | null;
  /** Entrada do histórico a corrigir (aberta pela pill). `null` = declaração NOVA
   *  (aberta pelo botão "Nível de confiança"), que empilha no histórico. */
  entry?: KrConfidence | null;
  /** Confirmação (toast) fica com quem abriu o modal. */
  onSaved?: (level: ConfidenceLevel) => void;
  /** Entrada removida do histórico · também pra confirmação. */
  onRemoved?: () => void;
}

const ICON_CLASS = {
  high: styles.iconHigh,
  medium: styles.iconMedium,
  low: styles.iconLow,
} as const;

/**
 * Nível de confiança de um KR · dropdown dos três níveis + justificativa livre
 * (teto de 500 caracteres, contador `CharCounter` do DS: âmbar a 85%, vermelho e
 * campo travado no limite). A obrigatoriedade da justificativa é config do Admin
 * (`confidenceSettings.justificationRequired`).
 *
 * Dois modos, porque confiança é HISTÓRICO e não um campo único:
 *  - **nova declaração** (botão do detalhe · `entry` ausente) · empilha uma entrada
 *    no log ao Salvar. Registrar de novo é o que produz a trilha de mudança de status.
 *  - **correção** (pill de uma entrada do histórico · `entry` presente) · edita AQUELA
 *    entrada, marca `editedAt` e não empilha. Trocar o nível aqui vale no ato.
 */
export default function KrConfidenceModal({
  open,
  onClose,
  kr,
  entry = null,
  onSaved,
  onRemoved,
}: KrConfidenceModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title={entry ? 'Editar nível de confiança' : 'Novo nível de confiança'}
      size="md"
    >
      {open && kr && (
        <KrConfidenceModalBody
          key={entry?.id ?? `new-${kr.id}`}
          kr={kr}
          entry={entry}
          onClose={onClose}
          onSaved={onSaved}
          onRemoved={onRemoved}
        />
      )}
    </Modal>
  );
}

function KrConfidenceModalBody({
  kr,
  entry,
  onClose,
  onSaved,
  onRemoved,
}: {
  kr: KeyResult;
  entry: KrConfidence | null;
  onClose: () => void;
  onSaved?: (level: ConfidenceLevel) => void;
  onRemoved?: () => void;
}) {
  const { addKrConfidence, updateKrConfidence, deleteKrConfidence, confidenceSettings } =
    useMetas();
  const viewProfile = useMetasViewProfile();
  const [level, setLevel] = useState<ConfidenceLevel | ''>(entry?.level ?? '');
  const [justification, setJustification] = useState(entry?.justification ?? '');
  // "Obrigatória" só vira mensagem depois que o campo foi tocado · abrir o modal já
  // em erro é ruído. O Salvar, esse sim, nasce travado.
  const [touched, setTouched] = useState(false);

  const required = confidenceSettings.justificationRequired;
  /* Conteúdo mínimo só vale com a obrigatoriedade ligada · é assim que Configurações
     oferece o controle (ver `SettingsConfidenceSection`), e repetir a dependência aqui
     evita que um estado salvo antigo (mínimo ligado, obrigatoriedade desligada) trave
     o Salvar sem que a tela de config mostre o porquê. */
  const minimum = required && confidenceSettings.justificationMinimum;
  const justificationError = rejectJustificationReason(justification, required, minimum);
  // `maxLength` no campo · o usuário ATINGE o teto, não passa dele.
  const limitReached = justification.length >= CONFIDENCE_JUSTIFICATION_MAX;
  const showError = justificationError !== null && touched;
  const canSave = level !== '' && justificationError === null;
  const selected = level === '' ? null : confidenceOption(level);

  /* Correção: trocar o nível vale NO ATO · reabrir pela pill e escolher outro já
     reflete no card e no histórico, sem passar pelo Salvar (que fica pra
     justificativa). Se a justificativa está impedindo o commit, a escolha fica
     local e o campo revela o motivo · nada é gravado pela metade.
     Declaração nova NÃO commita aqui: cada escolha empilharia uma entrada. */
  const handleLevelChange = (next: ConfidenceLevel) => {
    setLevel(next);
    if (!entry) return;
    if (rejectJustificationReason(justification, required) !== null) {
      setTouched(true);
      return;
    }
    updateKrConfidence(kr.id, entry.id, { level: next, justification });
  };

  const handleSave = () => {
    // `canSave` já garante `level !== ''` · o TS estreita o union pelo alias.
    if (!canSave) return;
    if (entry) {
      updateKrConfidence(kr.id, entry.id, { level, justification });
    } else {
      addKrConfidence(kr.id, { level, justification, by: currentUserName(viewProfile) });
    }
    onSaved?.(level);
    onClose();
  };

  const handleRemove = () => {
    if (!entry) return;
    deleteKrConfidence(kr.id, entry.id);
    onRemoved?.();
    onClose();
  };

  return (
    <div className={styles.modalBody}>
      <Select
        id="kr-confidence-level"
        label="Nível de confiança"
        required
        searchable={false}
        placeholder="Selecione o nível"
        value={level}
        onChange={value => handleLevelChange(value as ConfidenceLevel)}
        /* O trigger do Select é um input · só renderiza label que seja STRING.
           Os labels aqui são ReactNode (ícone + rótulo + hint), então sem
           `triggerText` o nível escolhido não apareceria ao reabrir o modal.
           `iconLeading` devolve a cor do nível na posição fechada. */
        triggerText={selected ? selected.label : undefined}
        iconLeading={
          selected ? (
            <selected.Icon
              size={16}
              strokeWidth={2}
              className={ICON_CLASS[selected.value]}
              aria-hidden="true"
            />
          ) : undefined
        }
        options={CONFIDENCE_OPTIONS.map(option => ({
          value: option.value,
          searchText: option.label,
          label: (
            <span className={styles.option}>
              <option.Icon
                size={16}
                strokeWidth={2}
                className={ICON_CLASS[option.value]}
                aria-hidden="true"
              />
              <span className={styles.optionText}>
                <span className={styles.optionLabel}>{option.label}</span>
                <span className={styles.optionHint}>{option.hint}</span>
              </span>
            </span>
          ),
        }))}
      />

      <div className={formStyles.formField}>
        <label className={formStyles.formLabel} htmlFor="kr-confidence-justification">
          Justificativa {required && <span className={formStyles.requiredMark}>*</span>}
        </label>
        <textarea
          id="kr-confidence-justification"
          className={`${formStyles.textarea} ${limitReached ? styles.textareaLimit : ''}`.trim()}
          value={justification}
          // Trava no teto · o CharCounter já avisou em âmbar desde os 425.
          maxLength={CONFIDENCE_JUSTIFICATION_MAX}
          onChange={e => {
            setTouched(true);
            setJustification(e.target.value);
          }}
          onBlur={() => setTouched(true)}
          placeholder="Por que este é o nível de confiança do KR?"
          aria-invalid={limitReached}
          aria-describedby="kr-confidence-counter"
        />
        <div className={styles.counterRow}>
          {showError ? (
            <span className={styles.fieldError}>{justificationError}</span>
          ) : minimum && justification !== '' ? (
            /* Contador de LETRAS enquanto não há erro · ensina a regra antes de barrar.
               Conta letras e não caracteres, senão diria "10" para dez traços e
               contradiria a própria regra que existe pra explicar. */
            <span className={styles.fieldHint}>{justificationHint(justification)}</span>
          ) : (
            limitReached && (
              <span className={styles.fieldLimit}>
                Limite de {CONFIDENCE_JUSTIFICATION_MAX} caracteres atingido.
              </span>
            )
          )}
          <CharCounter
            id="kr-confidence-counter"
            className={styles.counter}
            count={justification.length}
            max={CONFIDENCE_JUSTIFICATION_MAX}
            aria-live="polite"
          />
        </div>
      </div>

      {/* Corrigindo uma entrada, o footer abre espaço pro "Remover" na ponta
          esquerda (spread); numa declaração nova fica só Cancelar/Salvar. */}
      <div className={entry ? formStyles.formActionsSpread : formStyles.formActionsRight}>
        {entry && (
          <Button variant="destructive-tertiary" size="md" onClick={handleRemove}>
            Remover
          </Button>
        )}
        <div className={styles.footerActions}>
          {/* Na correção o nível já foi aplicado no ato · "Cancelar" mentiria,
              então vira "Fechar" e o Salvar segue valendo pra justificativa. */}
          <Button variant="secondary" size="md" onClick={onClose}>
            {entry ? 'Fechar' : 'Cancelar'}
          </Button>
          <Button variant="primary" size="md" disabled={!canSave} onClick={handleSave}>
            Salvar
          </Button>
        </div>
      </div>
    </div>
  );
}
