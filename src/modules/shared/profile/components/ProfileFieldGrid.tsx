import type { ProfileField } from '../data/mockProfile';
import styles from './ProfileFieldGrid.module.css';

export interface ProfileFieldGridProps {
  fields: ProfileField[];
}

const MASK = '•'.repeat(14);

/**
 * Grade de campos do perfil **em leitura** · dois por linha, rótulo acima e
 * valor como texto.
 *
 * Não é o `Input` do DS em `readOnly`: a caixa com borda promete edição, e a
 * pessoa clica no campo esperando digitar. No produto quem abre a edição é o
 * lápis do header do bloco, então em repouso isto aqui é texto, não
 * formulário. O `Input` volta quando a edição inline existir de verdade.
 *
 * Campo sensível fica **sempre** mascarado, sem olho pra revelar: no perfil de
 * outra pessoa o documento não é pra ser lido, e um botão de revelar convida
 * exatamente ao contrário.
 *
 * O `suffix` entra na mesma linha do valor, separado por um `·`. Em linha
 * própria ele esticava a célula e empurrava a linha seguinte da grade pra
 * baixo · a "Matrícula" ficava boiando longe do resto, parecendo outro
 * assunto.
 */
export function ProfileFieldGrid({ fields }: ProfileFieldGridProps) {
  return (
    <dl className={styles.grid}>
      {fields.map((field) => {
        const empty = field.value.length === 0;

        return (
          <div key={field.id} className={styles.field}>
            <dt className={styles.label}>{field.label}</dt>
            <dd className={styles.valueRow}>
              <span className={`${styles.value} ${empty ? styles.valueEmpty : ''}`}>
                {empty ? 'Não informado' : field.sensitive ? MASK : field.value}
              </span>

              {field.suffix && !empty && (
                <>
                  <span className={styles.divider} aria-hidden="true">
                    ·
                  </span>
                  <span className={styles.suffix}>{field.suffix}</span>
                </>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export default ProfileFieldGrid;
