import { useState } from 'react';
import { Alert, Avatar, AvatarLabelGroup, Button, EmptyState, Icon, MultiSelect, SegmentedControl, Select, Tooltip } from '@smartleader/ui';
import type { SegmentedOption, SelectOption } from '@smartleader/ui';
import { ChevronLeft, Trash2 } from 'lucide-react';
import { PEOPLE, initialsOf, photoSrc, personById, type Person } from '../../data/people';
import {
  ACCESS_LABELS,
  ROLE_LABELS,
  countLabel,
  relationsOf,
  type Access,
  type ExceptionEntry,
  type ShareException,
  type ShareRole,
  type ShareRow,
} from '../../rules/share';
import { PersonSummary } from './PersonSummary';
import { SmartFilterSheet } from './SmartFilterSheet';
import styles from './MatrixShareModal.module.css';

const ROLES: ShareRole[] = ['self', 'leader', 'coleader', 'indirect'];

/** V1 = busca (MultiSelect) · V2 = Smart Filter · alternância só do protótipo, para comparar. */
export type ExceptionsVersion = 'v1' | 'v2';

const EVALUATEES = [...PEOPLE].sort((a, b) => a.name.localeCompare(b.name));

const MISSING_LABELS: Record<Exclude<ShareRole, 'self'>, string> = {
  leader: 'Sem líder direto',
  coleader: 'Sem colíder',
  indirect: 'Sem líder indireto',
};

function accessOptions(role: ShareRole): SegmentedOption<Access>[] {
  const levels: Access[] = role === 'self' ? ['none', 'view'] : ['none', 'view', 'calibrate'];
  return levels.map((value) => ({ value, label: ACCESS_LABELS[value] }));
}

/** Papéis que de fato fogem da regra · um valor igual ao da regra não é exceção. */
function changedEntries(exception: ShareException, rule: ShareRow): ExceptionEntry[] {
  return exception.entries.filter((entry) => entry.access !== rule[entry.role]);
}

interface RoleRowProps {
  person: Person;
  role: ShareRole;
  ruleAccess: Access;
  entry: ExceptionEntry | undefined;
  onAccessChange: (access: Access) => void;
}

/** Um papel do avaliado · quem o ocupa, o acesso da regra como contexto e o acesso escolhido. */
function RoleRow({ person, role, ruleAccess, entry, onAccessChange }: RoleRowProps) {
  const holders = role === 'self' ? [] : relationsOf(person)[role];
  const missing = role !== 'self' && holders.length === 0;
  const value = entry ? entry.access : ruleAccess;
  const changed = value !== ruleAccess;
  return (
    <div className={styles.detailRole}>
      <div className={styles.holderGroup}>
        <span className={changed ? styles.detailRoleLabel : styles.detailRoleLabelMuted}>
          {ROLE_LABELS[role]}
        </span>
        {missing && <span className={styles.holders}>{MISSING_LABELS[role]}</span>}
        {holders.length > 0 && (
          <ul className={styles.holderList} aria-label={`${ROLE_LABELS[role]} de ${person.name}`}>
            {holders.map((holder) => (
              <li key={holder.id}>
                <AvatarLabelGroup
                  size="xs"
                  initials={initialsOf(holder.name)}
                  src={photoSrc(holder.photo)}
                  title={holder.name}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
      <span className={styles.detailRule}>{missing ? '·' : ACCESS_LABELS[ruleAccess]}</span>
      {missing ? (
        <span />
      ) : (
        <SegmentedControl<Access>
          ariaLabel={`Acesso de ${ROLE_LABELS[role]} ao resultado de ${person.name}`}
          options={accessOptions(role)}
          value={value}
          onChange={onAccessChange}
        />
      )}
    </div>
  );
}

interface ExceptionsViewProps {
  rule: ShareRow;
  exceptions: ShareException[];
  skipWithoutResult: boolean;
  onBack: () => void;
  version: ExceptionsVersion;
  filterOpen: boolean;
  onFilterOpenChange: (open: boolean) => void;
  /** Faixa à esquerda do modal onde o drawer do Smart Filter abre. */
  filterContainer: HTMLElement | null;
  /** Lista completa dos avaliados com exceção, na ordem escolhida. */
  onSetEvaluatees: (evaluateeIds: string[]) => void;
  onChange: (id: string, patch: Partial<Pick<ShareException, 'entries'>>) => void;
  onRemove: (id: string) => void;
}

/**
 * Exceções · lista e detalhe. À esquerda os avaliados com exceção; à direita o
 * avaliado selecionado com os quatro papéis: quem ocupa, o acesso da regra como
 * contexto e o acesso escolhido. Valor igual ao da regra não é exceção.
 */
export function ExceptionsView({
  rule,
  exceptions,
  skipWithoutResult,
  onBack,
  version,
  filterOpen,
  onFilterOpenChange,
  filterContainer,
  onSetEvaluatees,
  onChange,
  onRemove,
}: ExceptionsViewProps) {
  const [selectedEvaluateeId, setSelectedEvaluateeId] = useState<string | null>(null);

  const selected =
    exceptions.find((exception) => exception.evaluateeId === selectedEvaluateeId) ?? exceptions[0] ?? null;
  const selectedPerson = selected ? personById(selected.evaluateeId) : undefined;

  /* Só conta quem tem pelo menos um papel fora da regra. */
  const changed = exceptions.filter((exception) => changedEntries(exception, rule).length > 0);
  const exceptedPeople = new Set(changed.map((exception) => exception.evaluateeId));
  const followRule = PEOPLE.filter(
    (person) => !exceptedPeople.has(person.id) && !(skipWithoutResult && !person.hasResult),
  ).length;

  const addOptions: SelectOption[] = EVALUATEES.map((person) => ({
    value: person.id,
    /* Painel com avatar, nome, cargo e setor · o chip fica só com avatar e nome. */
    label: <PersonSummary person={person} />,
    chipLabel: (
      <span className={styles.optionPerson}>
        <Avatar
          size="xs"
          className={styles.optionAvatar}
          initials={initialsOf(person.name)}
          src={photoSrc(person.photo)}
          alt=""
        />
        {person.name}
      </span>
    ),
    searchText: `${person.name} ${person.jobTitle} ${person.department}`,
    disabled: skipWithoutResult && !person.hasResult,
  }));

  /* V2 · busca simples (escolha única, sem chips) por avaliado, cargo ou setor. */
  const searchOptions: SelectOption[] = EVALUATEES.map((person) => ({
    value: person.id,
    label: <PersonSummary person={person} />,
    triggerText: person.name,
    searchText: `${person.name} ${person.jobTitle} ${person.department}`,
    disabled: skipWithoutResult && !person.hasResult,
  }));

  /* Já está na lista: só abre no detalhe. */
  const addEvaluatee = (id: string) => {
    if (!exceptions.some((exception) => exception.evaluateeId === id)) {
      onSetEvaluatees([...exceptions.map((exception) => exception.evaluateeId), id]);
    }
    setSelectedEvaluateeId(id);
  };

  /* Escolher o mesmo acesso da regra devolve o papel para a regra. */
  const setAccess = (exception: ShareException, role: ShareRole, access: Access) => {
    const others = exception.entries.filter((entry) => entry.role !== role);
    const entries =
      access === rule[role]
        ? others
        : ROLES.flatMap((item) => {
            if (item === role) return [{ role, access }];
            const found = others.find((entry) => entry.role === item);
            return found ? [found] : [];
          });
    onChange(exception.id, { entries });
  };

  return (
    <div className={styles.tabBody}>
      <div className={styles.backLink}>
        <Button variant="link-gray" size="sm" underline="hover" iconLeading={<ChevronLeft size={16} />} onClick={onBack}>
          Voltar à regra
        </Button>
      </div>
      <div className={styles.sectionHead}>
        <h3 className={styles.sectionTitle}>Exceções</h3>
        <p className={styles.lead}>
          Selecione um avaliado e escolha o acesso de cada papel. Um acesso igual ao da regra não gera exceção.{' '}
          {`${countLabel(changed.length, 'avaliado com exceção', 'avaliados com exceção')} · ${countLabel(followRule, 'segue', 'seguem')} a regra.`}
        </p>
        {version === 'v2' && (
          <>
            <div className={styles.filterTrigger}>
              <Button
                variant="secondary"
                iconLeading={<Icon name="filter-lines" size={20} />}
                aria-expanded={filterOpen}
                aria-haspopup="dialog"
                onClick={() => onFilterOpenChange(true)}
              >
                Filtro Smart
              </Button>
            </div>
            <SmartFilterSheet
              open={filterOpen}
              onClose={() => onFilterOpenChange(false)}
              skipWithoutResult={skipWithoutResult}
              container={filterContainer}
              onApply={(ids) => {
                const current = exceptions.map((exception) => exception.evaluateeId);
                const added = ids.filter((id) => !current.includes(id));
                onSetEvaluatees([...current, ...added]);
                /* Quem entrou primeiro fica aberto no detalhe; se ninguém era novo, abre o primeiro encontrado. */
                setSelectedEvaluateeId(added[0] ?? ids[0] ?? null);
              }}
            />
          </>
        )}
      </div>

      <div className={styles.exceptionsSplit}>
        <div className={styles.exceptionsList}>
          {version === 'v1' && (
            <MultiSelect
              id="exception-add"
              placeholder="Buscar por avaliados, cargo ou setor"
              options={addOptions}
              value={exceptions.map((exception) => exception.evaluateeId)}
              chipOverflow="inline"
              selectAll
              onChange={(ids) => {
                const added = ids.find((id) => !exceptions.some((exception) => exception.evaluateeId === id));
                onSetEvaluatees(ids);
                /* Quem acabou de entrar fica selecionado no detalhe. */
                if (added) setSelectedEvaluateeId(added);
              }}
            />
          )}
          {version === 'v2' && (
            <Select
              id="exception-search"
              ariaLabel="Buscar avaliado, cargo ou setor"
              placeholder="Buscar avaliado, cargo ou setor"
              iconLeading={<Icon name="search-md" size={20} />}
              options={searchOptions}
              value=""
              onChange={(id) => {
                if (id) addEvaluatee(id);
              }}
            />
          )}
          {exceptions.length > 0 && (
            <ul className={styles.personList}>
              {exceptions.map((exception) => {
                const person = personById(exception.evaluateeId);
                if (!person) return null;
                const active = exception.id === selected?.id;
                return (
                  <li key={exception.id}>
                    <button
                      type="button"
                      className={active ? styles.personItemActive : styles.personItem}
                      aria-pressed={active}
                      onClick={() => setSelectedEvaluateeId(exception.evaluateeId)}
                    >
                      <PersonSummary person={person} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className={styles.exceptionDetail}>
          {selected && selectedPerson ? (
            <>
              <div className={styles.exceptionDetailHead}>
                <AvatarLabelGroup
                  size="md"
                  initials={initialsOf(selectedPerson.name)}
                  src={photoSrc(selectedPerson.photo)}
                  title={selectedPerson.name}
                  supportingText={`${selectedPerson.jobTitle} · ${selectedPerson.department}`}
                />
                <Tooltip text="Remover exceção" side="top">
                  <Button
                    variant="destructive-tertiary"
                    size="sm"
                    iconOnly
                    aria-label={`Remover exceção de ${selectedPerson.name}`}
                    onClick={() => {
                      onRemove(selected.id);
                      setSelectedEvaluateeId(null);
                    }}
                  >
                    <Trash2 size={16} />
                  </Button>
                </Tooltip>
              </div>
              <div className={styles.roleGridHeader} aria-hidden="true">
                <span>Papel</span>
                <span>Regra</span>
                <span>Acesso</span>
              </div>
              {ROLES.map((role) => (
                <RoleRow
                  key={role}
                  person={selectedPerson}
                  role={role}
                  ruleAccess={rule[role]}
                  entry={selected.entries.find((entry) => entry.role === role)}
                  onAccessChange={(access) => setAccess(selected, role, access)}
                />
              ))}
            </>
          ) : (
            <EmptyState
              icon={<Icon name="check-circle" size={24} />}
              title="Todos os avaliados seguem a regra"
              subtitle="Adicione um avaliado para definir um acesso diferente da regra."
            />
          )}
        </div>
      </div>

      <Alert
        color="brand"
        title="A exceção se aplica somente ao avaliado indicado"
        description="Alterações posteriores na regra não afetam a exceção, que permanece ativa até ser removida."
      />
    </div>
  );
}
