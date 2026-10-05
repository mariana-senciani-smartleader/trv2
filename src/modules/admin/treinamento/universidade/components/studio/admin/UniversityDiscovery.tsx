import { useState } from 'react'
import { Button } from '@smartleader/ui'
import { GraduationCap, Search, X } from 'lucide-react'
import { universityDiscoveryVisible, dismissUniversityDiscovery } from '../../../lib/studio/university-discovery'
import styles from './UniversityDiscovery.module.css'

export function UniversityDiscovery({ onTry }: { onTry: () => void }) {
  const [visible, setVisible] = useState(universityDiscoveryVisible)
  if (!visible) return null
  function dismiss() { dismissUniversityDiscovery(); setVisible(false) }
  return <section className={styles.banner} aria-labelledby="university-discovery-title">
    <button type="button" className={styles.close} onClick={dismiss} aria-label="Dispensar apresentação da Universidade"><X size={18} aria-hidden /></button>
    <div className={styles.copy}>
      <span className={styles.icon}><GraduationCap size={20} aria-hidden /></span>
      <h2 id="university-discovery-title">Vamos criar a sua Universidade?</h2>
      <p>Academias, conteúdos e trilhas em um só lugar, com a sua marca. Escolha um template e descubra uma nova forma de desenvolver pessoas.</p>
      <div className={styles.actions}>
        <Button type="button" size="sm" className={styles.primary} onClick={() => { dismiss(); onTry() }}>Testar Universidade</Button>
        <button type="button" className={styles.later} onClick={dismiss}>Agora não</button>
      </div>
    </div>
    <div className={styles.visual} aria-hidden="true">
      <div className={styles.mockWindow}>
        <div className={styles.chrome}><span className={styles.dots}><i /><i /><i /></span><span>universidade.smartleader.app</span><span className={styles.previewBadge}>Preview</span></div>
        <div className={styles.mockPage}>
          <div className={styles.mockHero}>
            <img src="/images/university-discovery.webp" alt="" width={1200} height={670} />
            <div className={styles.heroCopy}>
              <img className={styles.logo} src="/assets/logos/smartleader-logo.svg" alt="" />
              <strong>Universidade<br />Corporativa</strong>
              <span>Conhecimento que transforma o seu futuro.</span>
              <div className={styles.mockSearch}><Search size={8} /> O que você quer aprender hoje?</div>
            </div>
          </div>
          <div className={styles.mockCatalog}>
            <div className={styles.sectionHeading}><strong>Feita para você</strong><span>Ver todas →</span></div>
            <div className={styles.mockCards}>
              {[
                { title: 'Liderança e Gestão', image: '/images/thumb-1.jpg' },
                { title: 'Inovação e Tecnologia', image: '/images/thumb-2.jpg' },
                { title: 'Desenvolvimento Pessoal', image: '/images/thumb-3.jpg' },
              ].map(({title, image}) => <div className={styles.mockCard} key={title}><img src={image} alt="" loading="lazy" /><strong>{title}</strong></div>)}
            </div>
            <div className={styles.sectionHeading}><strong>Continue sua jornada</strong><span>Explore suas trilhas →</span></div>
            <div className={styles.progressTrack}><span /></div>
          </div>
        </div>
      </div>
      <span className={styles.sparkleOne}>✦</span><span className={styles.sparkleTwo}>✧</span>
    </div>
  </section>
}
