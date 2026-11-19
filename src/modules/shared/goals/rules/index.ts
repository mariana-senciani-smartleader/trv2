/* Camada de regras · 100% TypeScript puro, zero React.
 *
 * Tudo aqui roda em qualquer runtime: Vue, Node, teste. Quando o Plano de Metas
 * for implementado em outro framework, estes arquivos são COPIADOS, não
 * traduzidos · é a fronteira que separa o que se reaproveita do que se
 * reescreve.
 *
 * A contrapartida vale como regra de ouro do módulo: **decisão de negócio não
 * mora em componente.** Se uma condição responde "o sistema permite?" ou "qual
 * é o resultado?", ela pertence aqui. */
export * from './appraisal';
export * from './format';
export * from './months';
export * from './permissions';
export * from './weight';
