/* Geração e download de CSV.
 *
 * Fica em `lib/` e não em `rules/` de propósito: `rules/` guarda DECISÃO de
 * negócio, e isto é utilidade de saída. A separação só vale se for respeitada.
 *
 * PORTÁVEL mesmo assim · zero React. Só depende de APIs do browser, então em
 * outro framework é o mesmo arquivo. */

/**
 * Escapa uma célula.
 *
 * Aspas duplicadas porque o conteúdo carrega texto escrito por usuário
 * (justificativa de encerramento, anotação) e pode ter vírgula, aspas e quebra
 * de linha · sem isso o arquivo abre com colunas trocadas.
 */
function cell(value: unknown): string {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

export function toCsv(header: string[], rows: Array<Array<unknown>>): string {
  return [header, ...rows].map((row) => row.map(cell).join(',')).join('\n');
}

/** `historico-aumentar-teste-dezembro.csv` · sem acento, sem espaço. */
export function csvFileName(...parts: string[]): string {
  return `${parts
    .join('-')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}.csv`;
}

/**
 * Dispara o download.
 *
 * O BOM no início existe para o Excel reconhecer UTF-8 · sem ele, acentuação
 * abre corrompida, que é o defeito mais reportado em export de CSV.
 */
export function downloadCsv(fileName: string, content: string): void {
  const blob = new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
