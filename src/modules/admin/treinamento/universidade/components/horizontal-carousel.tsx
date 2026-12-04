import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '@smartleader/ui'
import styles from './horizontal-carousel.module.css'

/**
 * Carrossel horizontal com flechas · fileira rolável com um botão em cada
 * lateral que empurra uma "página" (a largura visível). As flechas somem nas
 * pontas. Usado em "Continue Aprendendo" pra os cards não empilharem.
 */
export function HorizontalCarousel({ children, ariaLabel }: { children: ReactNode; ariaLabel: string }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(true)

  /* Recalcula quais flechas valem · chamado na rolagem e quando o tamanho muda. */
  const sync = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const max = track.scrollWidth - track.clientWidth
    setAtStart(track.scrollLeft <= 1)
    setAtEnd(track.scrollLeft >= max - 1)
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(track)
    return () => observer.disconnect()
  }, [sync])

  const page = (direction: -1 | 1) => {
    const track = trackRef.current
    if (!track) return
    /* Rola quase uma tela cheia · deixa uma sobra pra manter contexto. */
    track.scrollBy({ left: direction * (track.clientWidth * 0.9), behavior: 'smooth' })
  }

  const single = atStart && atEnd

  return (
    <div className={styles.carousel}>
      {!single && (
        <button
          type="button"
          className={styles.arrow}
          data-side="left"
          onClick={() => page(-1)}
          disabled={atStart}
          aria-label="Ver anteriores"
        >
          <Icon name="chevron-left" size={20} />
        </button>
      )}
      <div
        ref={trackRef}
        className={styles.track}
        /* Funde o card em vez de cortar duro na borda · só do lado que ainda
           tem conteúdo pra rolar (mesma condição das flechas). */
        data-fade-start={!atStart || undefined}
        data-fade-end={!atEnd || undefined}
        onScroll={sync}
        role="group"
        aria-label={ariaLabel}
      >
        {children}
      </div>
      {!single && (
        <button
          type="button"
          className={styles.arrow}
          data-side="right"
          onClick={() => page(1)}
          disabled={atEnd}
          aria-label="Ver próximos"
        >
          <Icon name="chevron-right" size={20} />
        </button>
      )}
    </div>
  )
}
