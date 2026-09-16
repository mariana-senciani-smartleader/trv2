import { HelpIcon, Toggle } from '@smartleader/ui';
import type { ConfidenceSettings } from '../logic/confidence';
import { MAX_REPEATED_LETTERS, MIN_JUSTIFICATION_LETTERS } from '../logic/justification';
import styles from '../styles/settings.module.css';

interface SettingsConfidenceSectionProps {
  isV5: boolean;
  /** Rascunho · a aba só grava no contexto quando o rodapé Salvar é acionado. */
  value: ConfidenceSettings;
  onChange: (patch: Partial<ConfidenceSettings>) => void;
}

/** As duas legendas da persistência · o hint mostra a do estado atual e o tooltip
 *  junta as duas. Texto num lugar só pra não divergirem. Cada frase termina em
 *  ponto porque o tooltip as concatena. */
const PERSIST_HINT = {
  on: 'ao desativar o nível de confiança, mantém visível no card e no detalhe do KR o último nível já declarado, sem permitir declarar novos nem alterar os existentes.',
  off: 'ao desativar o nível de confiança, esconde os níveis por completo.',
} as const;

/** Mesma frase começando a sentença · o hint abre o parágrafo com maiúscula. */
function sentence(text: string): string {
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

/**
 * Config global do "Nível de confiança" (Admin · Configurações). Dois controles:
 * ligar a feature (desligada, o botão some do detalhe do KR e as pills somem dos
 * cards · os níveis já declarados ficam guardados) e tornar a justificativa
 * obrigatória (sem texto, o Salvar do modal de confiança fica travado).
 *
 * Grava no **Salvar** do rodapé da aba · o componente é controlado e não conhece o
 * contexto. ⚠️ Não confundir os dois "Salvar": o do rodapé grava ESTA config, o do
 * modal de confiança grava a declaração de um KR.
 *
 * ⚠️ O toggle aparece em DOIS lugares por linha, e só um renderiza: liderando (V5+,
 * modelo de duas colunas) ou ancorado à direita (v1 a v4, cards do A/B congelado).
 * Duplicar o elemento é o que mantém as duas apresentações sem um wrapper que
 * precisaria saber de layout.
 */
export default function SettingsConfidenceSection({
  isV5,
  value,
  onChange: updateConfidenceSettings,
}: SettingsConfidenceSectionProps) {
  const { enabled, justificationRequired, justificationMinimum, persistWhenDisabled } = value;

  return (
    <>
      <section className={isV5 ? styles.settingRow : styles.sectionCard}>
        {isV5 && (
          <span className={styles.settingRowControl}>
            <Toggle
              checked={enabled}
              onChange={checked => updateConfidenceSettings({ enabled: checked })}
              aria-label="Usar nível de confiança"
            />
          </span>
        )}
        <div className={styles.masterTextBlock}>
          <div className={styles.masterText}>
            <h3 className={styles.masterTitle}>Usar nível de confiança</h3>
            <p className={styles.masterHint}>
              Permite que o responsável declare, no detalhe do KR, a confiança em bater a
              meta até o fim do ciclo. Quando desativado, o botão não aparece no detalhe e
              as pills somem dos cards.
            </p>
          </div>
        </div>
        {!isV5 && (
          <Toggle
            checked={enabled}
            onChange={checked => updateConfidenceSettings({ enabled: checked })}
            aria-label="Usar nível de confiança"
          />
        )}
      </section>

      {/* Sem a feature ligada a obrigatoriedade não tem efeito · esmaece e trava
          (mesmo tratamento das frequências quando as notificações estão off). */}
      <section
        className={`${isV5 ? styles.settingRow : styles.sectionCard} ${enabled ? '' : styles.frequencyDisabled}`.trim()}
        aria-disabled={!enabled}
      >
        {isV5 && (
          <span className={styles.settingRowControl}>
            <Toggle
              checked={justificationRequired}
              disabled={!enabled}
              onChange={checked => updateConfidenceSettings({ justificationRequired: checked })}
              aria-label="Justificativa obrigatória"
            />
          </span>
        )}
        <div className={styles.masterTextBlock}>
          <div className={styles.masterText}>
            <h3 className={styles.masterTitle}>Justificativa obrigatória</h3>
            <p className={styles.masterHint}>
              Exige o preenchimento da justificativa (até 500 caracteres) para salvar o
              nível de confiança.
            </p>
          </div>
        </div>
        {!isV5 && (
          <Toggle
            checked={justificationRequired}
            disabled={!enabled}
            onChange={checked => updateConfidenceSettings({ justificationRequired: checked })}
            aria-label="Justificativa obrigatória"
          />
        )}
      </section>

      {/* Justificativa mínima · só existe com a obrigatoriedade LIGADA, e por isso não
          é esmaecida como os outros dependentes: ela some. Esmaecida, ocuparia uma linha
          permanente anunciando uma regra que não tem sobre o que incidir · "exigir
          conteúdo mínimo" numa justificativa que pode nem existir não quer dizer nada.

          As regras (mínimo de letras, limite de repetição, mensagens) são as MESMAS da
          branch `feat/avaliacao-justificativa-minima` · ver `logic/justification.ts`. */}
      {enabled && justificationRequired && (
        <section className={isV5 ? styles.settingRow : styles.sectionCard}>
          {isV5 && (
            <span className={styles.settingRowControl}>
              <Toggle
                checked={justificationMinimum}
                onChange={checked => updateConfidenceSettings({ justificationMinimum: checked })}
                aria-label="Justificativa mínima"
              />
            </span>
          )}
          <div className={styles.masterTextBlock}>
            <div className={styles.masterText}>
              <h3 className={styles.masterTitle}>Justificativa mínima</h3>
              <p className={styles.masterHint}>
                Exige conteúdo de verdade, e não só que o campo esteja preenchido: no
                mínimo {MIN_JUSTIFICATION_LETTERS} letras, sem contar pontuação, números
                e espaços, e no máximo {MAX_REPEATED_LETTERS} caracteres idênticos em
                sequência.
              </p>
            </div>
          </div>
          {!isV5 && (
            <Toggle
              checked={justificationMinimum}
              onChange={checked => updateConfidenceSettings({ justificationMinimum: checked })}
              aria-label="Justificativa mínima"
            />
          )}
        </section>
      )}

      {/* NÃO esmaece com a feature desligada · é justamente aí que ele age. Esmaecer
          junto esconderia o controle no único estado em que ele importa. */}
      <section className={isV5 ? styles.settingRow : styles.sectionCard}>
        {isV5 && (
          <span className={styles.settingRowControl}>
            <Toggle
              checked={persistWhenDisabled}
              onChange={checked => updateConfidenceSettings({ persistWhenDisabled: checked })}
              aria-label="Preservar o último nível declarado"
            />
          </span>
        )}
        <div className={styles.masterTextBlock}>
          <div className={styles.masterText}>
            <h3 className={`${styles.masterTitle} ${styles.masterTitleWithHelp}`}>
              Preservar o último nível declarado
              {/* O hint mostra só o estado ATUAL · o tooltip descreve os dois, pra
                  decidir sem precisar alternar o toggle e ver o que muda. */}
              <HelpIcon
                text="Preservar o último nível declarado"
                supportingText={`Ativado: ${PERSIST_HINT.on} Desativado: ${PERSIST_HINT.off}`}
                side="top"
                size={14}
                ariaLabel="O que muda ao preservar o último nível declarado"
              />
            </h3>
            <p className={styles.masterHint}>
              {sentence(persistWhenDisabled ? PERSIST_HINT.on : PERSIST_HINT.off)}
            </p>
          </div>
        </div>
        {!isV5 && (
          <Toggle
            checked={persistWhenDisabled}
            onChange={checked => updateConfidenceSettings({ persistWhenDisabled: checked })}
            aria-label="Preservar o último nível declarado"
          />
        )}
      </section>
    </>
  );
}
