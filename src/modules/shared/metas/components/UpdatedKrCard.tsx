import { useState } from 'react';
import { Button, Tag } from '@smartleader/ui';
import { CheckCircle2 } from 'lucide-react';
import type { CheckIn, KeyResult, OKR } from '../types';
import { calculateKRProgress } from '../logic/progress';
import { formatKrValue } from '../logic/format';
import MiniProgress from './MiniProgress';
import PersonIdentity from './PersonIdentity';
import styles from '../styles/overview.module.css';

interface UpdatedKrCardProps {
  kr: KeyResult;
  okr?: OKR;
  /** Último check-in do KR na semana aberta. */
  checkIn: CheckIn;
  /** Quantos check-ins o KR recebeu na semana · só aparece quando é mais de um. */
  count: number;
  /** Rótulo do time (setor · "Squad N" pra squad). Calculado pelo parent. */
  teamLabel?: string;
  onDetail: () => void;
}

/**
 * Uma linha de "KRs atualizados na semana" · o gêmeo positivo do `PendingKrCard`.
 *
 * Mesma anatomia e as mesmas classes do card de pendência de propósito: as duas listas
 * ocupam o MESMO card na tela (o zoom do burn-up troca uma pela outra), e mudar a estrutura
 * da linha faria a troca parecer navegação pra outro lugar em vez de troca de pergunta.
 *
 * O que muda é o miolo: em vez de "N dias sem atualização" a linha mostra **quando** foi e
 * **quanto andou** · a pergunta aqui é "o que produziu esta subida?", e o delta é a
 * resposta. Sem botão de check-in: o KR acabou de receber um, e oferecer outro no mesmo
 * lugar convidaria a sobrescrever o que a semana está justamente mostrando.
 */
export default function UpdatedKrCard({
  kr,
  okr,
  checkIn,
  count,
  teamLabel,
  onDetail,
}: UpdatedKrCardProps) {
  const progress = calculateKRProgress(kr);
  const isTeam = okr?.ownerType === 'team';
  const chipLabel = isTeam ? (teamLabel ?? 'Time') : 'Organização';
  const at = new Date(checkIn.createdAt);
  /* "qua, 15/07" · dia da semana junto da data porque a lista vive dentro do zoom de UMA
     semana, e ali a pergunta é "em que dia isso andou?", não "em que mês". */
  const weekday = at
    .toLocaleDateString('pt-BR', { weekday: 'short' })
    .replace('.', '');
  const dayLabel = `${weekday} ${at.getDate()}/${String(at.getMonth() + 1).padStart(2, '0')}`;
  /* Arredonda pra UMA decimal · subtrair dois valores decimais devolve resíduo binário
     (2,2 - 2,0 = 0.19999999999999996) e o card mostrava o número inteiro assim, ao lado de
     um valor formatado. Uma decimal é a precisão que o próprio KR usa. */
  const delta = Math.round((checkIn.value - checkIn.previousValue) * 10) / 10;

  /* Detalhe por BOTÃO, igual ao `PendingKrCard` · as duas listas trocam de lugar no MESMO
     card da tela, então elas não podem divergir na forma de abrir o detalhe: entrar no zoom
     mudaria a regra de interação no meio da leitura. O card em si é inerte.
     Aqui o "Detalhes" é o ÚNICO botão da linha, então ele segue a regra dos cards de lista
     (nasce `secondary`, vira `primary` na linha sob o cursor) · no card de pendência ele
     fica `secondary` fixo porque lá quem é CTA é o Check-in. */
  /* Ênfase por hover · botão ÚNICO na linha, então um degrau resolve: nasce `secondary` e
     vira `primary` no card sob o cursor. O degrau intermediário (`secondary-color`) fica
     pra lista de KRs sem atualização, que tem dois botões lado a lado e precisa desambiguar
     qual deles o ponteiro vai preencher. `onFocus`/`onBlur` borbulham (focusin/focusout) ·
     o teclado ganha o mesmo realce que o mouse. */
  const [active, setActive] = useState(false);

  return (
    <div
      className={styles.pendingCard}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
    >
      <div className={styles.pendingCardLeft}>
        <p className={styles.pendingTitle} title={kr.title}>
          {kr.title}
        </p>
        {/* Mesma pessoa desenhada pelo `PersonIdentity` do card de pendência · as duas
            listas ocupam o MESMO card na tela (o zoom troca uma pela outra), então divergir
            no bloco de identidade faria a troca parecer navegação pra outro lugar. */}
        <PersonIdentity name={checkIn.responsible} />
      </div>
      {/* Time do KR · a coluna existe no `.pendingCard`, que as duas listas compartilham ·
          sem a célula aqui, o selo de data cairia na coluna do chip e o cluster da direita
          na coluna do selo. */}
      <div className={styles.pendingTeam}>
        {okr && (
          <Tag size="sm" color="brand">
            {chipLabel}
          </Tag>
        )}
      </div>
      <span className={`${styles.updatedBadge} ${styles.pendingDays}`}>
        <CheckCircle2 size={14} strokeWidth={2.2} aria-hidden="true" />
        {dayLabel}
        {count > 1 && (
          <span className={styles.updatedCount}>
            {count} check-ins
          </span>
        )}
      </span>
      {/* Cluster da direita em GRID de colunas FIXAS, e não no `.pendingRight` (flex) ·
          ver a nota em `.updatedRight`. É o que faz a barra, o % e o valor caírem no mesmo
          x em todas as linhas, e é também o que estabiliza o selo de data: com a coluna da
          direita fixa, a coluna elástica do meio para de mudar de largura por linha. */}
      <div className={styles.updatedRight}>
        <div className={styles.pendingProgressWrap}>
          <MiniProgress value={progress} hideLabel />
        </div>
        <span className={styles.pendingPercent}>{progress}%</span>
        <span className={styles.updatedValue}>
          {formatKrValue(kr.currentValue, kr.targetValue, kr.unit)}
          {/* Delta só quando andou · check-in que corrige valor pra baixo (ou repete o
              mesmo número) não deveria se anunciar como avanço. */}
          {delta > 0 && <span className={styles.updatedDelta}>+{delta}</span>}
        </span>
        {/* Botão direto como item do grid (sem wrapper) · item de grid estica por default,
            então a largura vem da coluna de `.updatedRight` e nenhum CSS local toca a
            classe do Button do DS. `aria-label` porque "Detalhes" repetido na lista não
            diz de qual KR se trata. */}
        <Button
          variant={active ? 'primary' : 'secondary'}
          size="sm"
          onClick={onDetail}
          aria-label={`Ver detalhes de ${kr.title}`}
        >
          Detalhes
        </Button>
      </div>
    </div>
  );
}
