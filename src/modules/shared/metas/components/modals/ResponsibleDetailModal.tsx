import { AlertTriangle } from 'lucide-react';
import { Button, Modal, Tag } from '@smartleader/ui';
import type { KeyResult, OKR } from '../../types';
import { calculateKRProgress } from '../../logic/progress';
import { daysSince, formatKrValue } from '../../logic/format';
import MiniProgress from '../MiniProgress';
import PersonIdentity from '../PersonIdentity';
import { getTeamLabel } from '../../logic/teams';
import overviewStyles from '../../styles/overview.module.css';
import krStyles from '../../styles/kr.module.css';

interface ResponsibleDetailModalProps {
  open: boolean;
  onClose: () => void;
  name: string;
  /**
   * Times DISTINTOS dos KRs listados · a linha de origem é consolidada por pessoa, então
   * pode ser mais de um. Só alimenta o subtítulo (o time de cada KR se lê no OKR dele).
   */
  teams: string[];
  pendingKrs: KeyResult[];
  okrs: OKR[];
  /**
   * Gestor daquele KR · predicado (como o `canCheckIn`) e não um campo pronto: o gestor sai
   * do KR de origem ou do OKR, e a conta vive no `getManagerForKr` do parent. Duplicá-la
   * aqui daria duas versões da mesma regra.
   */
  managerForKr?: (kr: KeyResult) => string | undefined;
  onCheckInKr: (kr: KeyResult) => void;
  /** Abre o detalhe daquele KR · empilha sobre este modal, como o check-in. */
  onDetailKr: (kr: KeyResult) => void;
  /** Predicado por KR · quando retorna false, esconde o botão de check-in do KR
   *  (ex.: "Bloquear check-in" · só o Admin registra). Default: sempre true. */
  canCheckIn?: (kr: KeyResult) => boolean;
  /** Classe extra no modal (ex.: grayscale quando o ciclo está encerrado). */
  className?: string;
}

export default function ResponsibleDetailModal({
  open,
  onClose,
  name,
  teams,
  pendingKrs,
  okrs,
  managerForKr,
  onCheckInKr,
  onDetailKr,
  canCheckIn,
  className,
}: ResponsibleDetailModalProps) {
  /* Sem ênfase por hover aqui: com DOIS botões por card a hierarquia já é explícita
     (Detalhes secundário × Check-in primário) e trocar a variante no hover só
     piscaria. Nas listas da Overview, onde cada card tem um botão só, a regra do
     hover continua valendo. */
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title={`KRs pendentes · ${name}`}
      /* Com um time só, ele nomeia o recorte · com vários, a CONTAGEM deles, porque
         emendar 4 nomes no subtítulo quebra a linha e ainda assim não diz quem é quem
         (isso se lê no OKR de cada KR da lista). */
      subtitle={`${teams.length === 1 ? teams[0] : `${teams.length} times`} · ${pendingKrs.length} ${pendingKrs.length === 1 ? 'KR' : 'KRs'} sem atualização`}
      /* `xl` (720px) e não `lg` (512) · cada card do KR ganhou o par Responsável/Gestor do
         KR com cargo e setor, e em 512px o nome e o cargo truncavam sem necessidade. */
      size="xl"
      maxHeight="viewport"
      className={className}
    >
      <div className={overviewStyles.modalKrList}>
        {pendingKrs.map(kr => {
          const okr = okrs.find(o => o.id === kr.okrId);
          const days = Number.isFinite(daysSince(kr.lastCheckinDate))
            ? daysSince(kr.lastCheckinDate)
            : daysSince(kr.createdAt);
          const progress = calculateKRProgress(kr);
          const isLate = days > 14;
          /* Mesma convenção do `PendingKrCard`: setor (ou "Squad N") pro OKR de time e
             "Organização" pro de Org · quem enumera squad é o `getTeamLabel`. */
          const teamLabel = okr
            ? okr.ownerType === 'team'
              ? (getTeamLabel(okr, okrs) ?? 'Time')
              : 'Organização'
            : undefined;
          return (
            <div key={kr.id} className={overviewStyles.modalKrCard}>
              <div className={overviewStyles.modalKrHeader}>
                <p className={overviewStyles.modalKrTitle}>{kr.title}</p>
                {/* Time e atraso agrupados à DIREITA · os dois são status do KR, e como
                    irmãos soltos do `space-between` o chip cairia no meio, longe do selo
                    com que ele se parece. A lista é de uma pessoa só e os KRs dela podem
                    vir de times diferentes, então o chip é o que diz de qual time é cada
                    linha (o nome do OKR embaixo diz o objetivo, não o time). */}
                <span className={overviewStyles.modalKrHeaderMeta}>
                  {teamLabel && (
                    /* Brand pra qualquer time · a variante purple do Tag depende de tokens
                       violet que não existem no Nutshell (chip sem fundo). */
                    <Tag size="sm" color="brand">
                      {teamLabel}
                    </Tag>
                  )}
                  <span
                    className={`${overviewStyles.daysBadge} ${isLate ? overviewStyles.daysBadgeLate : ''}`}
                  >
                    <AlertTriangle size={14} strokeWidth={2.2} aria-hidden="true" />
                    {days} {days === 1 ? 'dia' : 'dias'}
                  </span>
                </span>
              </div>
              {okr && <p className={overviewStyles.modalKrOkrName}>OKR: {okr.title}</p>}
              <div className={overviewStyles.modalKrRow}>
                <div className={overviewStyles.modalKrProgress}>
                  <MiniProgress value={progress} label={`${progress}%`} />
                </div>
                <span className={overviewStyles.modalKrValue}>
                  {formatKrValue(kr.currentValue, kr.targetValue, kr.unit)}
                </span>
              </div>
              {/* Responsável e Gestor INLINE, por KR · entre o progresso e as ações.
                  Estava num bloco único no topo do modal e saiu de lá com a consolidação:
                  a lista é de uma pessoa, mas os KRs dela podem pender de OKRs diferentes,
                  e aí o gestor muda de KR pra KR · uma barra no topo teria que escolher um
                  ou listar todos. Aqui cada KR diz quem cobra o SEU check-in. */}
              <div className={overviewStyles.modalKrOwnership}>
                <span className={overviewStyles.modalKrOwnershipItem}>
                  {/* Rótulo na linha DE CIMA · reusa o `detailFieldLabel` do detalhe do KR
                      (mesmo caixa-alta e mesmo peso) em vez de uma cópia local: é o idioma
                      de "campo com rótulo" do módulo, e os dois modais têm que ler igual.
                      O espaçamento vem do `margin-bottom` dele, por isso o item não tem
                      `gap` · com os dois, o rótulo descolaria do valor. */}
                  <span className={krStyles.detailFieldLabel}>Responsável</span>
                  <PersonIdentity name={kr.responsible} />
                </span>
                {/* Sem gestor (ou gestor = a própria pessoa · KR de topo) o par não vira
                    "Gestor ·" vazio: a coluna simplesmente não existe naquele KR. */}
                {(() => {
                  const manager = managerForKr?.(kr);
                  if (!manager || manager === kr.responsible) return null;
                  return (
                    <span className={overviewStyles.modalKrOwnershipItem}>
                      {/* "Gestor do KR" e não "Gestor" · quem cobra ESTE KR sai da árvore de
                          OKR e não é necessariamente o líder direto da pessoa (esse fica no
                          tooltip do `PersonIdentity`). Com os dois em tela, o rótulo genérico
                          fazia parecer que era o mesmo dado. */}
                      <span className={krStyles.detailFieldLabel}>Gestor do KR</span>
                      <PersonIdentity name={manager} />
                    </span>
                  );
                })()}
              </div>
              {/* Detalhes existe sempre · com o check-in bloqueado ele fica sozinho no
                  rodapé, encostado à direita como qualquer footer do DS (nada de esticar
                  pra ocupar a linha). */}
              <div className={overviewStyles.modalKrActions}>
                <Button variant="secondary" size="sm" onClick={() => onDetailKr(kr)}>
                  Detalhes
                </Button>
                {(canCheckIn?.(kr) ?? true) && (
                  <Button variant="primary" size="sm" onClick={() => onCheckInKr(kr)}>
                    Check-in
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}
