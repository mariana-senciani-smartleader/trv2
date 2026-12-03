import { Badge, Button, ProgressBar } from '@smartleader/ui'
import type { Content } from '../lib/studio/catalog'
import { categories } from '../lib/studio/catalog'
import styles from './continue-learning-card.module.css'

/** id → nome da categoria · categoria criada no editor guarda o próprio nome como id. */
const categoryName = new Map(categories.map((c) => [c.id, c.name]))

/**
 * Card da fileira "Continue Aprendendo" (referência da Mariana · 01/12/2026):
 * capa à esquerda e, à direita, as categorias em badge, o título, o rótulo de
 * progresso e a barra com o "Continuar" ao lado. Horizontal porque quem volta
 * a um curso já iniciado quer ver onde parou.
 */
export function ContinueLearningCard({
  item,
  progress,
  onOpen,
}: {
  item: Content
  /** 0 a 100. */
  progress: number
  onOpen: () => void
}) {
  return (
    <article className={styles.card}>
      <div className={styles.cover}>
        <img className={styles.image} src={item.thumbnail} alt="" />
      </div>

      <div className={styles.body}>
        {item.categoryIds.length > 0 && (
          <div className={styles.badges}>
            {item.categoryIds.map((id) => (
              <Badge key={id} type="badge-modern" color="gray" size="sm">
                {categoryName.get(id) ?? id}
              </Badge>
            ))}
          </div>
        )}

        <div className={styles.heading}>
          <h3 className={styles.title}>{item.title}</h3>
          <span className={styles.progressLabel}>
            Progresso: <strong>{progress}%</strong>
          </span>
        </div>

        <div className={styles.footer}>
          <ProgressBar
            className={styles.bar}
            value={progress}
            size="sm"
            label={`Progresso em ${item.title}`}
          />
          <Button variant="primary" size="md" onClick={onOpen} aria-label={`Continuar ${item.title}`}>
            Continuar
          </Button>
        </div>
      </div>
    </article>
  )
}
