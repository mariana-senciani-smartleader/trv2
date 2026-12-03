import { useEffect, useState, type CSSProperties } from 'react';
import { Button, Icon, Modal } from '@smartleader/ui';
import Confetti from '../../../../../components/feedback/Confetti/Confetti';
import { AchievementBadge } from '../editor/gamification/AchievementBadge';
import { badgeDef } from '../editor/gamification/achievementBadges';
import type { Achievement } from '../types';
import styles from './AchievementUnlockedModal.module.css';

export interface AchievementUnlockedModalProps {
  /** Conquista desbloqueada · `null` não renderiza nada. */
  achievement: Achievement | null;
  courseTitle: string;
  /** Pontos somados no curso inteiro até aqui, com esta conquista incluída. */
  totalPoints: number;
  onClose: () => void;
  /**
   * Leva pro Marketplace · ausente na pré-visualização do admin, onde sair do
   * editor pro módulo de Gamificação não faz sentido.
   */
  onOpenMarketplace?: () => void;
  /** Ilha clara da pré-visualização · o modal é portalizado e sairia dela. */
  container?: HTMLElement | null;
}

/** Contagem dos pontos · passa dos 400ms de propósito, é comemoração. */
const COUNT_MS = 900;

/**
 * Pontos subindo de zero até o valor.
 *
 * É efeito de verdade (animação no tempo, não estado derivado), e o `setState`
 * mora dentro do callback do `requestAnimationFrame` · nada roda no corpo do
 * efeito, então não cai na invariante 10. Com `prefers-reduced-motion` a
 * duração vira zero e o número entra pronto no primeiro quadro.
 */
function PointsCounter({ points, totalPoints }: { points: number; totalPoints: number }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : COUNT_MS;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
      /* Desacelera no fim · o número assenta em vez de parar seco. */
      setValue(Math.round(points * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [points]);

  return (
    <div className={styles.points} style={{ '--delay': '140ms' } as CSSProperties}>
      <span className={styles.pointsValue}>+{value}</span>
      <span className={styles.pointsLabel}>
        pontos conquistados
        {totalPoints > points && <span className={styles.pointsTotal}>{totalPoints} no total deste curso</span>}
      </span>
    </div>
  );
}

/**
 * Marco de gamificação · entra depois que o colaborador termina a atividade
 * que cruzou o percentual configurado na etapa de Gamificação do curso.
 *
 * Mesma família da comemoração de 100% do perfil (PR #87): banner no topo,
 * arte sobreposta e bloco de desbloqueio embaixo. O que muda é a arte · aqui é
 * o emblema da conquista, que já é um SVG animado do editor, e os pontos, que
 * sobem de zero.
 *
 * Monta e desmonta com a conquista (em vez de ficar sempre no DOM com `open`
 * falso) porque confete e contador precisam reiniciar a cada marco · um curso
 * pode cruzar dois de uma vez.
 */
export function AchievementUnlockedModal({
  achievement,
  courseTitle,
  totalPoints,
  onClose,
  onOpenMarketplace,
  container,
}: AchievementUnlockedModalProps) {
  if (!achievement) return null;

  const def = badgeDef(achievement.badgeId);

  return (
    <>
      <Confetti />
      <Modal
        open
        onClose={onClose}
        size="md"
        headerType="centerAligned"
        closeButton={false}
        container={container ?? undefined}
        className={styles.modal}
        heroFullBleed
        hero={
          <div className={styles.hero}>
            <img className={styles.heroImage} src="/images/celebration-banner.jpg" alt="" />

            <button type="button" className={styles.close} onClick={onClose} aria-label="Fechar">
              <Icon name="x-close" size={16} />
            </button>

            {/* O emblema sai do banner e pousa sobre a borda · a arte da
                conquista é o assunto da tela, não a foto atrás. */}
            <span
              className={styles.badgeWrap}
              /* Halo na cor do próprio emblema · cada conquista tem a sua
                 paleta, como a arte do certificado. */
              style={{ '--halo': def.ring } as CSSProperties}
            >
              <span className={styles.badgeRing} aria-hidden="true" />
              <AchievementBadge badgeId={achievement.badgeId} size={104} className={styles.badge} />
            </span>
          </div>
        }
        title={<span className={styles.title}>Você atingiu {achievement.completionPct}% do curso!</span>}
        subtitle={
          <>
            <strong className={styles.achievementName}>{achievement.name}</strong>
            <br />
            {courseTitle}
          </>
        }
        actionsType="horizontalFill"
        actions={
          <>
            {onOpenMarketplace && (
              <Button variant="secondary" onClick={onOpenMarketplace} iconLeading={<Icon name="shopping-bag-01" size={18} />}>
                Ver o Marketplace
              </Button>
            )}
            <Button variant="primary" onClick={onClose}>
              Continuar o curso
            </Button>
          </>
        }
      >
        <div className={styles.body}>
          {/* `key` pela conquista · dois marcos seguidos com a mesma pontuação
              não re-disparariam a contagem só pela dependência do efeito. */}
          <PointsCounter key={achievement.id} points={achievement.points} totalPoints={totalPoints} />

          <p className={styles.market} style={{ '--delay': '260ms' } as CSSProperties}>
            <span className={styles.marketIcon} aria-hidden="true">
              <Icon name="shopping-bag-01" size={18} />
            </span>
            {/* A frase inteira num filho só · `.market` é flex, e `<strong>`
                solto viraria uma coluna no meio do texto. */}
            <span>
              Junte seus pontos e troque no <strong>Marketplace</strong> da sua empresa · confira os produtos elegíveis.
            </span>
          </p>
        </div>
      </Modal>
    </>
  );
}

export default AchievementUnlockedModal;
