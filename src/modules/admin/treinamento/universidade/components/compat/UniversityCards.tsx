import type { ComponentProps } from 'react'
import { ContentCard as Content, FeaturedContentCard as FeaturedContent, TrailCard as Trail, FeaturedTrailCard as FeaturedTrail, AcademyCard as Academy } from '@smartleader/ui'
import styles from './UniversityCards.module.css'

// One presentation rule for catalogue, editor canvas and student preview.
// Descriptions stay in the data model and remain available on detail pages.
const noDescription = () => null
const cardClass = (className?: string) => [styles.card, className].filter(Boolean).join(' ')
export function ContentCard(props: ComponentProps<typeof Content>) {
  return <Content {...props} className={`${cardClass(props.className)} ${styles.content}`} subtitle={undefined} renderSubtitle={noDescription} />
}
export function FeaturedContentCard(props: ComponentProps<typeof FeaturedContent>) {
  return <FeaturedContent {...props} className={cardClass(props.className)} subtitle={undefined} />
}
export function TrailCard(props: ComponentProps<typeof Trail>) {
  return <div className={`${styles.card} ${styles.passThrough}`}><Trail {...props} description="" renderDescription={noDescription} /></div>
}
export function FeaturedTrailCard(props: ComponentProps<typeof FeaturedTrail>) {
  return <FeaturedTrail {...props} className={cardClass(props.className)} description="" renderDescription={noDescription} />
}
export function AcademyCard(props: ComponentProps<typeof Academy>) {
  return <div className={`${styles.card} ${styles.passThrough}`}><Academy {...props} description="" /></div>
}
