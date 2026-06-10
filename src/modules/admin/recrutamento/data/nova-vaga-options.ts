/* Datasets fixos pra etapa Detalhes da vaga. Mantidos como arrays de objetos
   { value, label } pra cair direto no <Select options={...} /> do sml-ui. */

export interface SelectOption {
  value: string;
  label: string;
}

/* 18 áreas comuns em sistemas ATS · cobre ~95% dos casos reais. */
export const AREA_OPTIONS: SelectOption[] = [
  { value: 'tecnologia', label: 'Tecnologia' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'vendas', label: 'Vendas' },
  { value: 'rh', label: 'RH · Recursos Humanos' },
  { value: 'financeiro', label: 'Financeiro' },
  { value: 'operacoes', label: 'Operações' },
  { value: 'juridico', label: 'Jurídico' },
  { value: 'customer-success', label: 'Customer Success' },
  { value: 'design', label: 'Design' },
  { value: 'produto', label: 'Produto' },
  { value: 'logistica', label: 'Logística' },
  { value: 'administrativo', label: 'Administrativo' },
  { value: 'saude', label: 'Saúde' },
  { value: 'educacao', label: 'Educação' },
  { value: 'comunicacao', label: 'Comunicação' },
  { value: 'engenharia', label: 'Engenharia' },
  { value: 'pesquisa-dev', label: 'Pesquisa & Desenvolvimento' },
  { value: 'atendimento', label: 'Atendimento' },
];

export const LEVEL_OPTIONS: SelectOption[] = [
  { value: 'estagiario', label: 'Estagiário' },
  { value: 'junior', label: 'Júnior' },
  { value: 'pleno', label: 'Pleno' },
  { value: 'senior', label: 'Sênior' },
  { value: 'coordenador', label: 'Coordenador' },
  { value: 'supervisor', label: 'Supervisor' },
  { value: 'gerente', label: 'Gerente' },
  { value: 'diretor', label: 'Diretor' },
  { value: 'c-level', label: 'C-level (CEO, CTO, CFO…)' },
];

export const SCHOOLING_OPTIONS: SelectOption[] = [
  { value: 'fundamental', label: 'Ensino fundamental' },
  { value: 'medio', label: 'Ensino médio' },
  { value: 'tecnico', label: 'Técnico' },
  { value: 'superior', label: 'Superior' },
  { value: 'pos-especializacao', label: 'Pós-graduação / Especialização' },
  { value: 'mba', label: 'MBA' },
  { value: 'mestrado', label: 'Mestrado' },
  { value: 'doutorado', label: 'Doutorado' },
  { value: 'pos-doutorado', label: 'Pós-doutorado' },
];

export const CONTRACT_TYPE_OPTIONS: SelectOption[] = [
  { value: 'clt-efetivo', label: 'CLT (Efetivo)' },
  { value: 'clt-temporario', label: 'CLT (Temporário)' },
  { value: 'pj', label: 'PJ (Pessoa Jurídica)' },
  { value: 'freelancer', label: 'Freelancer' },
  { value: 'cooperado', label: 'Cooperado' },
  { value: 'estagio', label: 'Estágio' },
  { value: 'jovem-aprendiz', label: 'Jovem aprendiz' },
  { value: 'autonomo', label: 'Autônomo' },
  { value: 'temporario', label: 'Temporário' },
];

export const PERIOD_OPTIONS: SelectOption[] = [
  { value: 'freelancer', label: 'Freelancer / Sob demanda' },
  { value: 'integral', label: 'Período integral' },
  { value: 'meio-periodo', label: 'Meio período' },
  { value: 'flexivel', label: 'Flexível' },
  { value: '6x1', label: 'Escala 6x1' },
  { value: '5x2', label: 'Escala 5x2' },
  { value: '12x36', label: 'Escala 12x36' },
  { value: 'intermitente', label: 'Intermitente' },
  { value: '24x48', label: 'Escala 24x48' },
  { value: '4x1', label: 'Escala 4x1' },
];

export const WORKING_HOURS_OPTIONS: SelectOption[] = [
  { value: 'comercial', label: 'Comercial' },
  { value: 'flexivel', label: 'Flexível' },
  { value: 'matutino', label: 'Matutino' },
  { value: 'diurno', label: 'Diurno' },
  { value: 'noturno', label: 'Noturno' },
  { value: 'vespertino', label: 'Vespertino' },
];

export type CurrencyCode = 'BRL' | 'USD' | 'EUR' | 'GBP';

export interface CurrencyOption {
  value: CurrencyCode;
  label: string;
  symbol: string;
}

export const CURRENCY_OPTIONS: CurrencyOption[] = [
  { value: 'BRL', label: 'BRL · Real Brasileiro', symbol: 'R$' },
  { value: 'USD', label: 'USD · Dólar Americano', symbol: '$' },
  { value: 'EUR', label: 'EUR · Euro', symbol: '€' },
  { value: 'GBP', label: 'GBP · Libra Esterlina', symbol: '£' },
];

export type Modalidade = 'presencial' | 'remoto' | 'hibrido';

export interface ModalidadeOption {
  value: Modalidade;
  label: string;
  description: string;
  iconName: string;
}

export const MODALIDADE_OPTIONS: ModalidadeOption[] = [
  {
    value: 'presencial',
    label: 'Presencial',
    description: 'O candidato vai presencialmente no endereço informado acima',
    iconName: 'building-05',
  },
  {
    value: 'remoto',
    label: 'Remoto',
    description: 'O candidato trabalha de forma 100% remota',
    iconName: 'globe-01',
  },
  {
    value: 'hibrido',
    label: 'Híbrido',
    description: 'O candidato deve ir presencialmente algumas vezes na semana',
    iconName: 'laptop-02',
  },
];
