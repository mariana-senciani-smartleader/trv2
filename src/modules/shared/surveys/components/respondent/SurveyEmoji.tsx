import type { SurveyEmojiName } from '../../types';
import styles from './SurveyEmoji.module.css';

/**
 * Emoji animado das escalas · os mesmos GIFs do Smartleader atual
 * (`ng-app/static/img/research/emojis/<nome>.gif`), reduzidos de 256 pra 100px
 * (2x dos 50px exibidos) pra passar no `check:assets`. O DS não tem emoji animado;
 * proposta em `.sml-ui-pending/2026-10-07-animated-emoji.md`.
 *
 * Com "reduzir movimento" ligado no sistema, entra o primeiro quadro em PNG · GIF
 * não pausa por CSS. `expressionless` já é parado no legado (um quadro só).
 */
const EMOJI_BASE_PATH = '/assets/surveys/emojis';

export function SurveyEmoji({ name }: { name: SurveyEmojiName }) {
  return (
    <picture className={styles.emoji}>
      <source srcSet={`${EMOJI_BASE_PATH}/${name}.png`} media="(prefers-reduced-motion: reduce)" />
      <img className={styles.image} src={`${EMOJI_BASE_PATH}/${name}.gif`} alt="" width={50} height={50} />
    </picture>
  );
}
