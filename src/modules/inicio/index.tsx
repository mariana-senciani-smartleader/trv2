import { useState } from 'react';
import ModuleHeader from '../../components/shared/ModuleHeader/ModuleHeader';
import ContentContainer from '../../components/layout/ContentContainer';
import styles from './styles/inicio.module.css';

const TABS = [
  { label: 'Timeline', active: true },
  { label: 'Agenda', active: false },
  { label: 'Vagas', active: false },
];

export default function InicioModule() {
  const [tabs, setTabs] = useState(TABS);

  function handleTabChange(label: string) {
    setTabs(tabs.map((tab) => ({ ...tab, active: tab.label === label })));
  }

  return (
    <div>
      <ModuleHeader
        title="Módulo Início"
        subtitle="Seu Feed de informações e interações"
        tabs={tabs}
        onTabChange={handleTabChange}
      />
      <div className={styles.body}>
        <ContentContainer>
          <p className={styles.placeholder}>Conteúdo do módulo Início</p>
        </ContentContainer>
      </div>
    </div>
  );
}
