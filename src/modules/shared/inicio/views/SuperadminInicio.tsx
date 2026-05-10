import { Building2, CircleDollarSign, UsersRound } from 'lucide-react';
import SuperAdminPageHero from '../components/SuperAdminPageHero';
import styles from './SuperadminInicio.module.css';

interface ActionCard {
  id: string;
  title: string;
  description: string;
  chip: string;
  icon: typeof Building2;
}

const ACTION_CARDS: ActionCard[] = [
  {
    id: 'crm',
    title: 'CRM',
    description: 'Pipeline de clientes, oportunidades e renovações.',
    chip: 'Em breve',
    icon: UsersRound,
  },
  {
    id: 'financeiro',
    title: 'Financeiro',
    description: 'Receita recorrente, faturamento e cobrança por conta.',
    chip: 'Em breve',
    icon: CircleDollarSign,
  },
  {
    id: 'contas',
    title: 'Contas',
    description: 'Gestão de empresas-cliente, plano e usuários ativos.',
    chip: 'Em breve',
    icon: Building2,
  },
];

export default function SuperadminInicio() {
  return (
    <>
      <SuperAdminPageHero
        eyebrow="Operações"
        title="Operações Smartleader."
        lead="Painel de controle do time interno · gestão de clientes, receita e operação dos produtos Smartleader em um só lugar."
      />

      <div className={styles.grid}>
        {ACTION_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              className={styles.card}
              aria-disabled="true"
              onClick={() => {}}
            >
              <div className={styles.cardHeader}>
                <span className={styles.cardIcon}>
                  <Icon size={18} strokeWidth={1.75} />
                </span>
                <span className={styles.cardChip}>{card.chip}</span>
              </div>
              <div className={styles.cardBody}>
                <h2 className={styles.cardTitle}>{card.title}</h2>
                <p className={styles.cardDesc}>{card.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </>
  );
}
