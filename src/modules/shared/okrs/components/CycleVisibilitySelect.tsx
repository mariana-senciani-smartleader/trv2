import { Icon } from '@smartleader/ui';
import { useEffect, useRef, useState } from 'react';
import { ListChecks } from 'lucide-react';
import type { Cycle } from '../types';
import SelectCheckBox from './SelectCheckBox';
import styles from './multi-select-filter.module.css';
import hierarchyStyles from '../styles/hierarchy.module.css';

interface CycleVisibilitySelectProps {
  /** Ciclos escondidos do seletor pelo X · já filtrados de excluídos por quem chama. */
  hidden: Cycle[];
  onRestore: (cycles: Cycle[]) => void;
}

/**
 * Reverte o "remover do dropdown" · vive na barra de ciclo da aba OKR, entre o anel de
 * progresso e o seletor de ciclo.
 *
 * **Só existe quando há o que reabilitar.** Sem ciclo escondido, o controle não
 * renderiza · um seletor vazio ao lado do de ciclo confundiria os dois e ocuparia a
 * barra prometendo escolha que não há.
 *
 * ⚠️ **A permissão fica em quem chama, não aqui** (`showCycleRestore` em
 * `OkrsHierarchyTab`): reabilitar segue a mesma regra de esconder · Administrador da
 * conta apenas. O mesmo sinalizador governa o rótulo do seletor vizinho ("Vigente" ou
 * "Ciclo"), e uma trava interna faria os dois discordarem. O `return null` abaixo é
 * rede de segurança, não a regra.
 *
 * Morava em Configurações › Ciclo até 15/09/2026. Veio pra cá porque é o reverso de uma
 * ação que acontece AQUI (o X do dropdown de ciclo): quem escondeu um ciclo sem querer
 * procura o desfazer ao lado do seletor, não numa aba de configuração que talvez nem
 * saiba que existe.
 *
 * **O Reabilitar é o PRIMEIRO item do painel**, e não um botão ao lado da caixa. Fora
 * dela, ele ficava órfão na barra de ciclo e parecia uma terceira ação da toolbar; no
 * topo do painel ele é lido como o que fazer com o que se acabou de marcar.
 *
 * ⚠️ **É o último seletor local do módulo.** Os vizinhos (`VisibilityFilter`,
 * `KrEditRolesSelect`, `ResponsibleSelect`) viraram `MultiSelect`/`Select` do DS em
 * 25/10/2026; este não vai porque o painel do `MultiSelect` só desenha
 * `checkbox + label` · `onSelect`, `disabled`, `icon` e `separatorBefore` existem no
 * `SelectOption` mas só o `Select` os implementa (conferido na 0.30.1). Enquanto isso
 * não cair, o controle fica aqui · ver
 * `.sml-ui-pending/2026-10-25-multiselect-linha-de-acao.md`.
 */
export default function CycleVisibilitySelect({
  hidden,
  onRestore,
}: CycleVisibilitySelectProps) {
  const [open, setOpen] = useState(false);
  const [marked, setMarked] = useState<string[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (hidden.length === 0) return null;

  const toggle = (id: string) =>
    setMarked(current =>
      current.includes(id) ? current.filter(v => v !== id) : [...current, id],
    );

  /* Marcação é CRUZADA com a lista viva em vez de limpa por efeito · id de ciclo que
     saiu da lista simplesmente não casa aqui, e derivar na renderização evita o
     `setState` em `useEffect` (invariante 10). Reabilitar dois de três não deixa
     fantasma apontando pra opção que não existe mais. */
  const selected = hidden.filter(c => marked.includes(c.id));

  const restore = () => {
    if (selected.length === 0) return;
    onRestore(selected);
    setMarked([]);
    setOpen(false);
  };

  return (
    <div className={hierarchyStyles.cycleBarField}>
      {/* "Ciclos" e não "Visibilidade" · a toolbar logo abaixo já tem um controle com
          esse nome (Meus OKRs / Encerrados / Excluídos), e dois rótulos iguais a poucos
          centímetros governando coisas diferentes é colisão garantida. */}
      <span className={hierarchyStyles.cycleBarLabel}>Ciclos</span>
      <div ref={rootRef} className={styles.root}>
      <div
        role="button"
        tabIndex={0}
        className={styles.control}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setOpen(o => !o);
          }
        }}
      >
        <ListChecks size={16} strokeWidth={2} className={styles.leadingIcon} aria-hidden="true" />
        <div className={styles.chips}>
          {selected.length === 0 ? (
            <span className={styles.baseLabel}>
              {hidden.length} {hidden.length === 1 ? 'ciclo removido' : 'ciclos removidos'}
            </span>
          ) : (
            selected.map(cycle => (
              <span key={cycle.id} className={styles.chip}>
                {cycle.name}
                <button
                  type="button"
                  className={styles.chipRemove}
                  aria-label={`Desmarcar ${cycle.name}`}
                  onClick={event => {
                    event.stopPropagation();
                    toggle(cycle.id);
                  }}
                >
                  <Icon name="x-close" size={12} strokeWidth={2.4} aria-hidden="true" />
                </button>
              </span>
            ))
          )}
        </div>
        <Icon name="chevron-down" size={16} strokeWidth={2} className={styles.chevron} aria-hidden="true" />
      </div>

      {open && (
        <div className={styles.panel} role="menu">
          {/* Ação no topo · o que fazer com o que está marcado. Desabilitada sem
              marcação: reabilitar sem alvo não tem o que fazer, e um item aceso que
              não responde é pior que um apagado. */}
          <button
            type="button"
            className={`${styles.option} ${styles.actionOption}`}
            disabled={selected.length === 0}
            onClick={restore}
          >
            <Icon name="refresh-ccw-01" size={16} strokeWidth={2} aria-hidden="true" />
            Reabilitar
            {selected.length > 0 && ` (${selected.length})`}
          </button>
          <div className={styles.separator} aria-hidden="true" />
          {hidden.map(cycle => (
            <button
              key={cycle.id}
              type="button"
              className={styles.option}
              onClick={() => toggle(cycle.id)}
            >
              <SelectCheckBox checked={marked.includes(cycle.id)} />
              {cycle.name}
            </button>
          ))}
          </div>
        )}
      </div>
    </div>
  );
}
