import { Checkbox, Icon, type IconName, Input, ProgressBar, Tooltip } from '@smartleader/ui';
import type { KeyResult } from '../types';
import { useMetas } from '../../../../hooks/useMetas';
import { useMetasViewProfile } from '../../../../hooks/useMetasViewProfile';
import { canEditKrFields } from '../logic/visibility';
import type { SiblingTargetDrafts, SubKrAllocation } from '../logic/subKrAllocation';
import { formatNumberBR, truncate } from '../logic/format';
import { unitInputAddons } from '../logic/unitInputAddons';
import { selectOnFocus } from '../logic/selectOnFocus';
import styles from '../styles/subKrAllocation.module.css';

const TITLE_MAX = 32;

interface SubKrAllocationPanelProps {
  parentKr: KeyResult;
  /** Distribuição já calculada pelo form (inclui a linha de rascunho e os ajustes
   *  pendentes dos irmãos) · painel e validação do Salvar leem a MESMA conta. */
  allocation: SubKrAllocation;
  /** Metas dos IRMÃOS ajustadas aqui e ainda não salvas (`krId` → texto do input). */
  siblingDrafts: SiblingTargetDrafts;
  onSiblingDraftChange: (krId: string, value: string) => void;
  /** Ids de irmãos com input vazio/inválido · marcam o campo em erro. */
  invalidSiblingIds: string[];
  /** Modo Equalizar ligado · as metas viram partes iguais e os campos travam. */
  equalized: boolean;
  onEqualizedChange: (equalized: boolean) => void;
  /** Equalizar indisponível (nada rateável) · o checkbox aparece desabilitado. */
  equalizeDisabled: boolean;
}

const STATUS_CLASS = {
  complete: styles.complete,
  short: styles.short,
  exceeded: styles.exceeded,
} as const;

const STATUS_ICON: Record<'complete' | 'short' | 'exceeded', IconName> = {
  complete: 'check-circle',
  short: 'alert-circle',
  exceeded: 'alert-triangle',
};

/* Cor do consolidado por situação · faltando distribuir fica na cor padrão (estado
   normal de uma decomposição em andamento, não merece alerta). */
const CONSOLIDATED_CLASS = {
  complete: styles.consolidatedComplete,
  short: '',
  exceeded: styles.consolidatedExceeded,
} as const;

/**
 * Gestão da distribuição das metas dos sub-KRs, dentro do form de sub-KR: quem já
 * existe, quanto cada um leva, quanto o KR de origem prevê e quanto a soma cobre ·
 * com a meta de cada irmão EDITÁVEL na própria lista, pra rebalancear sem sair
 * procurando e reabrindo um a um.
 *
 * Nada é gravado aqui: os ajustes ficam em rascunho no form e só são aplicados no
 * Salvar (o Cancelar descarta tudo, inclusive as metas dos irmãos). Por isso a
 * `allocation` vem pronta de fora · é a mesma conta que decide o bloqueio do Salvar.
 *
 * Permissão é POR LINHA: só vira input o irmão que este perfil poderia editar
 * abrindo o sub-KR (mesmo gate da árvore) · os demais seguem em leitura.
 */
export default function SubKrAllocationPanel({
  parentKr,
  allocation,
  siblingDrafts,
  onSiblingDraftChange,
  invalidSiblingIds,
  equalized,
  onEqualizedChange,
  equalizeDisabled,
}: SubKrAllocationPanelProps) {
  const { krs, okrs, krEditRoles } = useMetas();
  const viewProfile = useMetasViewProfile();

  const unit = parentKr.unit ? ` ${parentKr.unit}` : '';
  const { rows, consolidated, parentTarget, remaining, status } = allocation;
  const statusIcon = STATUS_ICON[status];
  const coverage = parentTarget === 0 ? 0 : (consolidated / parentTarget) * 100;
  const changedCount = rows.filter(row => row.isChanged).length;

  const canEditSibling = (kr: KeyResult): boolean =>
    canEditKrFields(viewProfile, kr, okrs, krs, krEditRoles);

  const statusText =
    status === 'complete'
      ? 'A soma das metas fecha exatamente com a meta do KR de origem.'
      : status === 'short'
        ? `Faltam ${formatNumberBR(remaining)}${unit} para completar a meta do KR de origem. Você pode salvar assim mesmo.`
        : `A soma excede a meta do KR de origem em ${formatNumberBR(Math.abs(remaining))}${unit}. Não é possível salvar enquanto ultrapassar.`;

  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <span className={styles.title}>Distribuição das metas</span>
        <span className={styles.headerRight}>
          <span className={styles.count}>
            {rows.length} {rows.length === 1 ? 'sub-KR' : 'sub-KRs'}
          </span>
          {/* Liga/desliga binário · checkbox, não radio: radio sozinho não desmarca
              e o modo precisa ser reversível. */}
          <Tooltip
            text="Equalizar metas"
            supportingText="Divide a meta do KR de origem em partes iguais entre os sub-KRs que você pode editar. Os travados mantêm a meta e não participam da equalização."
            side="top"
          >
            <span className={styles.equalizeControl}>
              <Checkbox
                size="sm"
                checked={equalized}
                disabled={equalizeDisabled}
                onChange={onEqualizedChange}
              >
                Equalizar
              </Checkbox>
            </span>
          </Tooltip>
        </span>
      </div>

      <div className={styles.rows}>
        {rows.map(row => {
          const sibling = row.isDraft ? undefined : krs.find(k => k.id === row.id);
          const editable = sibling ? canEditSibling(sibling) : false;
          const isInvalid = invalidSiblingIds.includes(row.id);
          return (
            <div
              key={row.id}
              className={`${styles.row} ${row.isDraft ? styles.rowDraft : ''}`.trim()}
            >
              <span className={styles.rowTitle} title={row.title}>
                {truncate(row.title, TITLE_MAX)}
              </span>
              {row.responsible && (
                <span className={styles.rowResponsible}>{row.responsible}</span>
              )}
              {row.isChanged && (
                <span className={styles.rowChangedMark}>
                  alterado · era {formatNumberBR(row.savedTarget)}
                </span>
              )}

              {row.isDraft ? (
                <span
                  className={`${styles.rowTarget} ${row.isPending ? styles.rowPending : ''}`.trim()}
                >
                  {row.isPending ? 'meta a definir' : `${formatNumberBR(row.target)}${unit}`}
                </span>
              ) : editable ? (
                <span className={styles.rowInput}>
                  <Input
                    size="sm"
                    type="number"
                    {...unitInputAddons(parentKr.unit ?? '')}
                    value={siblingDrafts[row.id] ?? String(row.savedTarget)}
                    disabled={equalized}
                    destructive={isInvalid}
                    aria-label={`Meta de ${row.title}`}
                    onChange={e => onSiblingDraftChange(row.id, e.target.value)}
                    onFocus={selectOnFocus}
                  />
                </span>
              ) : (
                /* Sem permissão pra editar este sub-KR · valor em leitura, com o
                   motivo à mão em vez de um campo que não responde. */
                <span className={styles.rowTarget}>
                  {formatNumberBR(row.target)}
                  {unit}
                  <Tooltip
                    text="Sem permissão para editar"
                    supportingText={`A meta de "${row.title}" só pode ser alterada por quem gerencia este sub-KR.`}
                    side="top"
                  >
                    <span className={styles.rowLock}>
                      <Icon name="lock-01" size={12} title="Sem permissão para editar" />
                    </span>
                  </Tooltip>
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className={styles.totals}>
        {/* Barra = quanto da meta do pai já foi distribuída. Passar de 100% é o
            caso de excesso · o MiniProgress trava o preenchimento e o número real
            aparece na linha de situação. */}
        <ProgressBar value={coverage} size="sm" label={`${Math.round(coverage)}%`} />
        <div className={styles.totalRow}>
          <span className={styles.totalLabel}>Consolidado dos sub-KRs</span>
          <span className={`${styles.totalValue} ${CONSOLIDATED_CLASS[status]}`.trim()}>
            {formatNumberBR(consolidated)}
            {unit}
          </span>
        </div>
        <div className={styles.totalRow}>
          <span className={styles.totalLabel}>Previsto no KR de origem</span>
          <span className={styles.totalValue}>
            {formatNumberBR(parentTarget)}
            {unit}
          </span>
        </div>
      </div>

      <p
        className={`${styles.status} ${STATUS_CLASS[status]}`.trim()}
        role={status === 'exceeded' ? 'alert' : 'status'}
      >
        <Icon name={statusIcon} size={14} strokeWidth={2} className={styles.statusIcon} aria-hidden="true" />
        {statusText}
      </p>

      {/* Deixa explícito que as metas dos irmãos ainda NÃO foram gravadas · sem
          isso o painel parece salvar no ato e o Cancelar viraria perda silenciosa. */}
      {changedCount > 0 && (
        <p className={styles.pendingNote} role="status">
          {changedCount === 1
            ? '1 meta de outro sub-KR será alterada ao salvar.'
            : `${changedCount} metas de outros sub-KRs serão alteradas ao salvar.`}{' '}
          Cancelar descarta os ajustes.
        </p>
      )}

      {invalidSiblingIds.length > 0 && (
        <p className={`${styles.status} ${styles.exceeded}`.trim()} role="alert">
          <Icon
            name="alert-triangle"
            size={14}
            strokeWidth={2}
            className={styles.statusIcon}
            aria-hidden="true"
          />
          Preencha a meta dos sub-KRs em destaque para salvar.
        </p>
      )}
    </section>
  );
}
