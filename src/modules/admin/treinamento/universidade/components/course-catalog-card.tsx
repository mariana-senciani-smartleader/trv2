import { Heart, Users } from 'lucide-react'
import { Avatar, Badge, Button } from '@smartleader/ui'
import type { Content } from '../lib/studio/catalog'
import { categories } from '../lib/studio/catalog'
import { personFor } from '../../course/data/people'
import { confettiBurst } from '../../course/learner/confettiBurst'

/** id → nome da categoria · categoria criada no editor guarda o próprio nome como id. */
const categoryName = new Map(categories.map((c) => [c.id, c.name]))

/**
 * Card de curso do catálogo do colaborador (Mariana · 01/12/2026): categorias
 * em badge azul, título, nº de matriculados, duas linhas de descrição,
 * instrutor com foto e o botão primary do DS. Sem play de vídeo no hover · o
 * realce é elevação + leve zoom na capa.
 */
export function CourseCatalogCard({
  item,
  onSelect,
  isFavorite,
  onToggleFavorite,
}: {
  item: Content
  onSelect: () => void
  isFavorite: boolean
  onToggleFavorite: () => void
}) {
  const instructor = item.cast[0] ? personFor(item.cast[0]) : null

  return (
    <article
      onClick={onSelect}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
    >
      {/* ── Capa · zoom leve no hover ── */}
      <div className="relative aspect-video overflow-hidden">
        <img
          src={item.thumbnail}
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            if (!isFavorite) confettiBurst()
            onToggleFavorite()
          }}
          aria-label={isFavorite ? `Remover ${item.title} dos favoritos` : `Favoritar ${item.title}`}
          aria-pressed={isFavorite}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-transform hover:bg-black/60 active:scale-90"
        >
          <Heart className="h-4 w-4" fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* ── Corpo ── */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        {item.categoryIds.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {item.categoryIds.map((id) => (
              /* Modern gray · bg neutro, texto escuro legível, sem ponto. */
              <Badge key={id} type="badge-modern" color="gray" size="sm">
                {categoryName.get(id) ?? id}
              </Badge>
            ))}
          </div>
        ) : null}

        <h3 className="line-clamp-2 text-base font-bold leading-snug text-foreground">
          {item.title}
        </h3>

        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Users className="h-3.5 w-3.5" />
          {item.enrolled.toLocaleString('pt-BR')} matriculados
        </span>

        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {item.description}
        </p>

        {/* ── Rodapé · instrutor + acesso ── */}
        <footer className="mt-auto flex items-center justify-between gap-3 pt-3">
          {instructor ? (
            <span className="flex min-w-0 items-center gap-2">
              <Avatar size="sm" src={instructor.photoUrl} alt={instructor.name} />
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="truncate text-xs font-semibold text-foreground">{instructor.name}</span>
                <span className="text-[11px] text-muted-foreground">Instrutor</span>
              </span>
            </span>
          ) : (
            <span />
          )}
          <Button
            variant="primary"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              onSelect()
            }}
          >
            Acessar o curso
          </Button>
        </footer>
      </div>
    </article>
  )
}
