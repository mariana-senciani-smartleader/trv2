import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Badge, ContentContainer, Icon, ModuleHeader, Select } from '@smartleader/ui';
import { IndicationCell } from '../../../shared/indications/components/IndicationCell';
import { IndicationPeriod } from '../../../shared/indications/components/IndicationPeriod';
import { evaluationResultsPath } from '../../../admin/performance/paths';
import { EVALUATIONS } from '../data/mock';
import { useFlow } from '../hooks/useFlow';
import { useToast } from '../hooks/useToast';
import styles from './EvaluationListView.module.css';

const TABS = [
  { label: 'Avaliação Formal', active: true },
  { label: 'Avaliação em Massa' },
  { label: 'Avaliações Expressas' },
  { label: 'PDI' },
];

export function EvaluationListView() {
  const { goToKanban, relation } = useFlow();
  const navigate = useNavigate();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [scope, setScope] = useState('minhas');
  const [status, setStatus] = useState('ativas');

  return (
    <div>
      <ModuleHeader
        title="Módulo de Desempenho"
        subtitle="Acompanhe avaliações, resultados e planos de desenvolvimento individual do seu time."
        tabs={TABS}
      />
      <div className={styles.body}>
        <ContentContainer>
          <div className={styles.toolbar}>
            <div className={styles.searchWrap}>
              <Icon name="search-md" size={18} />
              <input
                className={styles.searchInput}
                placeholder="Digite sua busca"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className={styles.filters}>
              <Select
                id="pdi-scope"
                options={[
                  { value: 'minhas', label: 'Minhas avaliações' },
                  { value: 'equipe', label: 'Avaliações da equipe' },
                ]}
                value={scope}
                onChange={setScope}
              />
              <Select
                id="pdi-status"
                options={[
                  { value: 'ativas', label: 'Ativas' },
                  { value: 'finalizadas', label: 'Finalizadas' },
                ]}
                value={status}
                onChange={setStatus}
              />
            </div>
          </div>

          <div className={styles.tableCard}>
            <div className={`${styles.row} ${styles.headRow}`} role="row">
              <span>Avaliações</span>
              <span>Liberação</span>
              <span>Finalização</span>
              <span>Status</span>
              <span className={styles.center}>Estatísticas</span>
              <span className={styles.center}>Indicação</span>
              <span className={styles.center}>Acompanhar</span>
              <span className={styles.center}>Iniciar</span>
            </div>

            {EVALUATIONS.map((ev) => (
              <div
                key={ev.id}
                className={styles.row}
                role="button"
                tabIndex={0}
                onClick={goToKanban}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    goToKanban();
                  }
                }}
              >
                <span className={styles.evTitle}>{ev.title}</span>
                <span className={styles.muted}>
                  <IndicationPeriod evaluationId={ev.id} edge="start" />
                  {ev.releasePeriod}
                </span>
                <span className={styles.muted}>
                  <IndicationPeriod evaluationId={ev.id} edge="end" />
                  {ev.closePeriod}
                </span>
                <span>
                  <Badge type="pill-color" color="success" icon="dot">
                    Liberada
                  </Badge>
                </span>
                <span className={styles.center}>
                  <strong>{ev.progressLabel}</strong>
                </span>
                <span className={styles.center}>
                  <IndicationCell evaluationId={ev.id} isLeader={relation === 'leader'} toast={toast} />
                </span>
                <span className={styles.center}>
                  {/* Gestor acompanha o ciclo pela dashboard da avaliação (Resultados >
                      Overview, na visão dele) · o colaborador não tem dashboard, como no
                      Smartleader atual. */}
                  <button
                    type="button"
                    className={styles.iconAction}
                    aria-label="Acompanhar"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (relation === 'leader') navigate(evaluationResultsPath(ev.id));
                    }}
                  >
                    <Icon name="file-05" size={18} />
                  </button>
                </span>
                <span className={styles.center}>
                  <button
                    type="button"
                    className={styles.startBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      goToKanban();
                    }}
                  >
                    Iniciar
                  </button>
                </span>
              </div>
            ))}
          </div>
        </ContentContainer>
      </div>
    </div>
  );
}
