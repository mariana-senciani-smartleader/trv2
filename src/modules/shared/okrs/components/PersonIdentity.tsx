import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Avatar, Popover } from '@smartleader/ui';
import {
  collaboratorLeader,
  collaboratorSector,
  getCollaboratorMeta,
} from '../logic/collaborators';
import { getAvatarUrl } from '../logic/avatars';
import { getInitials } from '../logic/format';
import styles from '../styles/person.module.css';

interface PersonIdentityProps {
  name: string;
  /** `xs` = linha de card/lista · `sm` = campo de modal (nome em corpo maior). */
  size?: 'xs' | 'sm';
  /** Conteúdo colado no nome (ex.: badge de time do KR). */
  trailing?: ReactNode;
}

/** Atraso pra esconder · o mesmo do pattern de hover popover (`patterns/hover-popovers.md`). */
const HIDE_DELAY_MS = 150;

/**
 * Uma pessoa na tela: avatar, **nome, cargo e setor** · e, no hover, o **Gestor direto**.
 *
 * Existe como componente porque a mesma pessoa aparece em três lugares que precisam ler
 * igual (linha de "Responsáveis por KRs sem atualização", cards do modal de pendências e
 * campos do detalhe do KR). Antes cada um montava avatar + nome à mão e só a linha da
 * Overview mostrava contexto · quem abria o modal perdia cargo e setor.
 *
 * O Gestor direto fica no HOVER, e não na linha, porque responde uma pergunta de segunda
 * ordem ("a quem essa pessoa responde?"). Na linha ele competiria com o cargo, que é o que
 * identifica a pessoa · era justamente o que o card de responsáveis fazia antes: mostrava
 * `Gestor · <nome>` e não dizia o cargo de quem estava devendo check-in.
 *
 * ⚠️ **Gestor direto** (organograma · `CollaboratorMeta.leader`) não é o **Gestor do KR**
 * (`getManagerForKr`, da árvore de OKR). Coincidem com frequência e divergem sempre que a
 * pessoa trabalha para outro time · ver a nota em `CollaboratorMeta.leader`.
 */
export default function PersonIdentity({
  name,
  size = 'xs',
  trailing,
}: PersonIdentityProps) {
  const meta = getCollaboratorMeta(name);
  /* Setor do CADASTRO, direto · squad não é setor de pessoa (é do OKR de time), então não
     há nada pra "resolver" aqui. Houve um `personSectorLabel` que traduzia o setor "Squad"
     pra "Squad 1" na identidade da pessoa · saiu junto com a premissa errada: quem lidera
     um squad tem cargo e área próprios, e o squad aparece no chip de time do KR. */
  const sector = collaboratorSector(name);
  const role = meta?.role;
  const leader = collaboratorLeader(name);
  const leaderMeta = getCollaboratorMeta(leader);
  const leaderSector = collaboratorSector(leader);

  /* Popover do DS aberto por HOVER (ele é click por natureza) · o painel tem avatar e duas
     linhas, coisa que o `Tooltip` do DS não aceita (`text`/`supportingText` são string).
     Controlado pra reusar posicionamento, portal e click-outside de lá, sem reimplementar.
     O atraso pra fechar é o pattern da casa: sem ele, o gap entre gatilho e painel faz o
     popover piscar quando o mouse atravessa. */
  const [open, setOpen] = useState(false);
  const hideTimer = useRef<number | null>(null);
  const show = () => {
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    setOpen(true);
  };
  const scheduleHide = () => {
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setOpen(false), HIDE_DELAY_MS);
  };
  useEffect(
    () => () => {
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    },
    [],
  );

  const identity = (
    <span className={`${styles.person} ${size === 'sm' ? styles.personSm : ''}`.trim()}>
      <Avatar
        size={size}
        src={getAvatarUrl(name)}
        initials={getInitials(name)}
        alt={name}
      />
      <span className={styles.text}>
        <span className={styles.nameRow}>
          <span className={styles.name}>{name}</span>
          {trailing}
        </span>
        {/* Cargo e setor na MESMA linha, separados por `·` · duas linhas empilhariam a
            célula e o card de lista tem altura fixa por design. */}
        {(role || sector) && (
          <span className={styles.meta}>{[role, sector].filter(Boolean).join(' · ')}</span>
        )}
      </span>
    </span>
  );

  /* Sem gestor direto (topo da hierarquia) não há painel · painel vazio é pior que ausente. */
  if (!leader) return identity;

  return (
    /* Os handlers de hover ficam num wrapper POR FORA do Popover, e não no elemento passado
       como `trigger`: o Popover clona o trigger injetando os handlers de abertura dele
       (`getReferenceProps` do floating-ui), e isso SOBRESCREVE `onMouseEnter`/`onFocus` de
       quem chega de fora · com eles no trigger o painel só abria no clique. */
    <span
      className={styles.trigger}
      onMouseEnter={show}
      onMouseLeave={scheduleHide}
      /* Foco abre também · o teclado chega aqui pelo `Visualizar` da linha, e a informação
         não pode existir só pro mouse. */
      onFocus={show}
      onBlur={scheduleHide}
    >
      <Popover
        open={open}
        /* Clique e Esc também passam por aqui · mapeados pro mesmo estado, senão um clique
           no nome abriria o painel e o `mouseleave` não o fecharia. */
        onOpenChange={setOpen}
        placement="top-start"
        className={styles.leaderPanel}
        trigger={identity}
      >
        {/* Hover no PAINEL mantém aberto · sem isso, atravessar o gap gatilho → painel
            (offset do floating-ui) fecharia no meio do caminho. */}
        <div onMouseEnter={show} onMouseLeave={scheduleHide}>
          <p className={styles.leaderTitle}>Gestor direto</p>
          <span className={styles.leaderPerson}>
            <Avatar
              size="xs"
              src={getAvatarUrl(leader)}
              initials={getInitials(leader)}
              alt={leader}
            />
            <span className={styles.leaderName}>{leader}</span>
          </span>
          {(leaderMeta?.role || leaderSector) && (
            <p className={styles.leaderMeta}>
              {[leaderMeta?.role, leaderSector].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
      </Popover>
    </span>
  );
}
