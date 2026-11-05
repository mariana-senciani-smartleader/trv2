import { useState } from 'react';
import { Coins } from 'lucide-react';
import { ModuleHeader, Toggle, Button } from '@smartleader/ui';
import PremiosView from './views/PremiosView';
import UnitsManagementView from './views/UnitsManagementView';
import StubView from './views/StubView';
import styles from './styles/adminMarketplace.module.css';

type AdminTab =
  | 'Prêmios'
  | 'Categorias'
  | 'Pedidos'
  | 'Colaboradores'
  | 'Movimentações'
  | 'Relatórios'
  | 'Unidades de retirada';

const TAB_LABELS: AdminTab[] = [
  'Prêmios',
  'Categorias',
  'Pedidos',
  'Colaboradores',
  'Movimentações',
  'Relatórios',
  'Unidades de retirada',
];

const STUBS: Record<string, { title: string; subtitle: string }> = {
  Categorias: { title: 'Categorias de prêmios', subtitle: 'Gerencie as categorias do catálogo.' },
  Pedidos: { title: 'Pedidos do marketplace', subtitle: 'Acompanhe os pedidos dos colaboradores.' },
  Colaboradores: { title: 'Colaboradores com acesso', subtitle: 'Gerencie quem tem acesso ao marketplace.' },
  Movimentações: { title: 'Movimentações de EsquiCoin', subtitle: 'Histórico de créditos e débitos.' },
  Relatórios: { title: 'Relatórios do marketplace', subtitle: 'Métricas e indicadores de uso.' },
};

export default function AdminMarketplaceModule() {
  const [activeTab, setActiveTab] = useState<AdminTab>('Prêmios');
  const [marketplaceEnabled, setMarketplaceEnabled] = useState(true);

  const tabs = TAB_LABELS.map((label) => ({ label, active: label === activeTab }));

  function handleTabChange(label: string) {
    setActiveTab(label as AdminTab);
  }

  let content: React.ReactNode;
  if (activeTab === 'Prêmios') {
    content = <PremiosView />;
  } else if (activeTab === 'Unidades de retirada') {
    content = <UnitsManagementView />;
  } else {
    const stub = STUBS[activeTab];
    content = <StubView stubKey={activeTab} title={stub.title} subtitle={stub.subtitle} />;
  }

  return (
    <div>
      <div className={styles.headerWrap}>
        <div className={styles.toggleRow}>
          <div className={styles.toggleWrap}>
            <Toggle
              checked={marketplaceEnabled}
              onChange={setMarketplaceEnabled}
              aria-label="Ativar Marketplace para Colaboradores"
            />
            <span className={styles.toggleLabel}>Ativar Marketplace para Colaboradores</span>
          </div>
          <Button variant="secondary" iconLeading={<Coins size={18} />}>
            Smartcoins
          </Button>
        </div>

        <ModuleHeader
          title="Marketplace de prêmios"
          tabs={tabs}
          onTabChange={handleTabChange}
        />
      </div>

      <div className={styles.body}>{content}</div>
    </div>
  );
}
