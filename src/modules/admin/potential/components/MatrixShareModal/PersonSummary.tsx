import { AvatarLabelGroup } from '@smartleader/ui';
import { initialsOf, photoSrc, type Person } from '../../data/people';
import styles from './MatrixShareModal.module.css';

/** Avatar, nome, cargo e setor · a mesma leitura na lista de exceções e no painel da busca. */
export function PersonSummary({ person }: { person: Person }) {
  return (
    <AvatarLabelGroup
      size="sm"
      initials={initialsOf(person.name)}
      src={photoSrc(person.photo)}
      title={person.name}
      supportingText={
        <>
          <span className={styles.personMeta}>{person.jobTitle}</span>
          <span className={styles.personMeta}>{person.department}</span>
        </>
      }
    />
  );
}
