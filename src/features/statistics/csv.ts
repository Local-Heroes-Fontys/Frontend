/** A cell of a CSV export: null is written as "niet gemeten", never as 0. */
export type CsvCell = string | number | null;

/**
 * Downloads rows as a CSV file. Semicolons and a byte order mark, so Excel with Dutch settings
 * opens it in columns with the accents right. Built from the same response as the page, so the
 * export and the screen always say the same.
 */
export function downloadCsv(filename: string, rows: CsvCell[][]) {
  const text = rows.map((row) => row.map(csvCell).join(';')).join('\r\n');
  const blob = new Blob([`﻿${text}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function csvCell(cell: CsvCell): string {
  const text = cell === null ? 'niet gemeten' : String(cell);
  return /[";\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** A number from a report for outside the team: 1 to 4 are left out, as on the page. */
export function reportCountCell(count: { value: number | null; hidden: boolean }): CsvCell {
  return count.hidden ? 'minder dan 5' : count.value;
}

/** A file name without spaces or accents: "clubrapport-judoclub-woensel-2026-11.csv". */
export function csvFileName(...parts: string[]): string {
  const name = parts
    .join('-')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${name}.csv`;
}
