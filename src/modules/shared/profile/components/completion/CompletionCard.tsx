import { Button, ProgressBar } from '@smartleader/ui';
import type {
  CompletionItem,
  CompletionSnapshot,
  SectionAlign,
} from '../../data/profileCompletion';
import ArrowDownLong from './ArrowDownLong';
import styles from './CompletionCard.module.css';

export interface CompletionCardProps {
  completion: CompletionSnapshot;
  onGoToNext: (item: CompletionItem, align?: SectionAlign) => void;
}

/**
 * Card aglutinado · a forma escolhida na rodada 2. Linha única abaixo das
 * abas, com percentual, barra, contador e, à direita, o resumo do que falta e
 * a ação primária.
 *
 * **Não fecha e não expande**: sem ×, sem lista. Ao rolar a página ele vira
 * float (ver `CompletionFloat`) e volta ao rolar de volta ao topo · é isso que
 * substitui o "fechar".
 *
 * O resumo do que falta saiu daqui: ele brigava com o "4 de 8 itens" logo ao
 * lado, dois recortes do mesmo dado na mesma linha. Quem lista as pendências
 * agora é o float.
 */
export function CompletionCard({ completion, onGoToNext }: CompletionCardProps) {
  /* Pula "Foto de perfil": ela não tem bloco pra preencher na página, e o CTA
     precisa levar a algum lugar onde dê pra fazer alguma coisa. Na lista do
     float ela continua clicável, com pulso na própria foto do header. */
  const next = completion.pending.find((i) => i.id !== 'photo') ?? completion.pending[0];

  return (
    <div className={styles.card}>
      <div className={styles.progressBlock}>
        <span className={styles.percent}>{completion.percent}%</span>
        <span className={styles.bar}>
          <ProgressBar
            value={completion.percent}
            size="sm"
            label={`Perfil ${completion.percent}% completo`}
          />
        </span>
        <span className={styles.counter}>
          {completion.doneCount} de {completion.total} itens concluídos
        </span>
      </div>

      <div className={styles.actionBlock}>
        <span className={styles.title}>Complete seu perfil e conquiste o seu selo</span>

        <Button
          variant="primary"
          size="sm"
          iconTrailing={<ArrowDownLong size={16} />}
          /* `center`: o card mora no topo da página, então o clique precisa
             descer até o bloco mesmo que ele já apareça na dobra · e deixar
             ele inteiro no meio da tela, pronto pra preencher. */
          onClick={() => next && onGoToNext(next, 'center')}
        >
          Completar agora
        </Button>
      </div>
    </div>
  );
}

export default CompletionCard;
