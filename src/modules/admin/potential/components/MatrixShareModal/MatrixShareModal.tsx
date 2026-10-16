import { useMemo, useState } from 'react';
import { Button, Modal, Tabs } from '@smartleader/ui';
import { ChevronLeft, Share2 } from 'lucide-react';
import type { MatrixSummary } from '../../data/matrices';
import { PEOPLE, personById } from '../../data/people';
import {
  applyAdminFlag,
  computeGrants,
  diffGrants,
  expandRows,
  summarizeByPerson,
  type AdminShare,
  type ShareException,
  type ShareRow,
} from '../../rules/share';
import { AdminsTab } from './AdminsTab';
import { ExceptionsView } from './ExceptionsView';
import { PeopleAccessTab } from './PeopleAccessTab';
import { RuleView } from './RuleView';
import { ShareReview } from './ShareReview';
import styles from './MatrixShareModal.module.css';

export interface MatrixShareState {
  rule: ShareRow;
  exceptions: ShareException[];
  admins: Record<string, AdminShare>;
  skipWithoutResult: boolean;
}

const TAB_RULE = 'Quem vê o resultado';
const TAB_PEOPLE = 'Por pessoa';
const TAB_ADMINS = 'Administradores';

let exceptionSeq = 0;

function grantsOf(state: MatrixShareState) {
  const complete = state.exceptions.filter((exception) => exception.entries.length > 0);
  return computeGrants(expandRows(state.rule, complete), { skipWithoutResult: state.skipWithoutResult });
}

interface MatrixShareModalProps {
  matrix: MatrixSummary;
  saved: MatrixShareState;
  onClose: () => void;
  onSave: (next: MatrixShareState) => void;
}

/**
 * Compartilhar matriz · regra por papel + exceções (canvas "Compartilhar matriz ·
 * nova proposta"). A regra vale para todos os avaliados; cada exceção muda um
 * papel de um avaliado. Ao salvar, o par regra + exceções expande para as flags
 * por avaliado que a produção guarda. Montado só quando aberto.
 */
export function MatrixShareModal({ matrix, saved, onClose, onSave }: MatrixShareModalProps) {
  const [draft, setDraft] = useState<MatrixShareState>(saved);
  const [tab, setTab] = useState(TAB_RULE);
  const [showExceptions, setShowExceptions] = useState(false);
  const [reviewing, setReviewing] = useState(false);

  const savedGrants = useMemo(() => grantsOf(saved), [saved]);
  const draftGrants = useMemo(() => grantsOf(draft), [draft]);
  const summaries = useMemo(() => summarizeByPerson(draftGrants), [draftGrants]);
  const changes = useMemo(() => diffGrants(savedGrants, draftGrants), [savedGrants, draftGrants]);

  const exceptedNames = [...new Set(draft.exceptions.map((exception) => exception.evaluateeId))].flatMap((id) => {
    const person = personById(id);
    return person ? [person.name] : [];
  });

  const update = (patch: Partial<MatrixShareState>) => setDraft((current) => ({ ...current, ...patch }));

  const setAdminFlag = (adminIds: string[], flag: keyof AdminShare, value: boolean) => {
    setDraft((current) => {
      const admins = { ...current.admins };
      for (const id of adminIds) {
        admins[id] = applyAdminFlag(admins[id] ?? { view: false, edit: false, calibrate: false }, flag, value);
      }
      return { ...current, admins };
    });
  };

  /* Exceção sem papel não vai pra revisão nem pro salvo. */
  const finished = { ...draft, exceptions: draft.exceptions.filter((exception) => exception.entries.length > 0) };

  const actions = reviewing ? (
    <>
      <Button variant="secondary" onClick={() => setReviewing(false)}>
        Voltar e ajustar
      </Button>
      <Button variant="primary" onClick={() => onSave(finished)}>
        Salvar compartilhamento
      </Button>
    </>
  ) : (
    <>
      <Button variant="secondary" onClick={onClose}>
        Cancelar
      </Button>
      <Button variant="primary" onClick={() => setReviewing(true)}>
        Revisar e salvar
      </Button>
    </>
  );

  /* Nas exceções, a volta pra regra fica na ponta esquerda do footer · slot
     `footerCheckbox` do layout `horizontalRightCheckbox` do DS. */
  const footerStart =
    !reviewing && tab === TAB_RULE && showExceptions ? (
      <Button variant="link-gray" iconLeading={<ChevronLeft size={16} />} onClick={() => setShowExceptions(false)}>
        Voltar à regra
      </Button>
    ) : undefined;

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={false}
      title={reviewing ? 'Revisar compartilhamento' : `Compartilhar ${matrix.name}`}
      subtitle={
        reviewing
          ? `${matrix.name} · verifique as alterações de acesso antes de salvar.`
          : `Defina quem pode ver e calibrar o resultado dos ${PEOPLE.length} avaliados desta matriz.`
      }
      featuredIcon={reviewing ? <Share2 size={24} /> : undefined}
      featuredIconShape="circle"
      maxWidth={reviewing ? 760 : 960}
      maxHeight="viewport"
      divider
      actionsType={footerStart ? 'horizontalRightCheckbox' : 'horizontalRight'}
      footerCheckbox={footerStart}
      actions={actions}
    >
      {reviewing ? (
        <ShareReview
          changes={changes}
          ruleBefore={saved.rule}
          ruleAfter={finished.rule}
          exceptionCount={finished.exceptions.length}
          adminsBefore={saved.admins}
          adminsAfter={draft.admins}
        />
      ) : (
        <div className={styles.body}>
          <Tabs
            variant="underline"
            aria-label="Seções do compartilhamento"
            items={[{ label: TAB_RULE }, { label: TAB_PEOPLE, badge: summaries.length }, { label: TAB_ADMINS }]}
            value={tab}
            onChange={setTab}
          />
          {tab === TAB_RULE &&
            (showExceptions ? (
              <ExceptionsView
                rule={draft.rule}
                exceptions={draft.exceptions}
                skipWithoutResult={draft.skipWithoutResult}
                onAdd={(evaluateeId) => {
                  /* Uma exceção por avaliado · adicionar de novo só seleciona a existente. */
                  if (draft.exceptions.some((exception) => exception.evaluateeId === evaluateeId)) return;
                  exceptionSeq += 1;
                  update({
                    exceptions: [
                      ...draft.exceptions,
                      { id: `new-${exceptionSeq}`, evaluateeId, entries: [] },
                    ],
                  });
                }}
                onChange={(id, patch) =>
                  update({
                    exceptions: draft.exceptions.map((exception) =>
                      exception.id === id ? { ...exception, ...patch } : exception,
                    ),
                  })
                }
                onRemove={(id) => update({ exceptions: draft.exceptions.filter((exception) => exception.id !== id) })}
              />
            ) : (
              <RuleView
                rule={draft.rule}
                skipWithoutResult={draft.skipWithoutResult}
                exceptionCount={exceptedNames.length}
                exceptionNames={exceptedNames}
                onRuleChange={(role, access) =>
                  update({
                    rule:
                      role === 'self'
                        ? { ...draft.rule, self: access === 'none' ? 'none' : 'view' }
                        : { ...draft.rule, [role]: access },
                  })
                }
                onSkipWithoutResultChange={(value) => update({ skipWithoutResult: value })}
                onOpenExceptions={() => setShowExceptions(true)}
              />
            ))}
          {tab === TAB_PEOPLE && <PeopleAccessTab summaries={summaries} />}
          {tab === TAB_ADMINS && <AdminsTab admins={draft.admins} onFlagChange={setAdminFlag} />}
        </div>
      )}
    </Modal>
  );
}
