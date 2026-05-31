import Papa from 'papaparse';
import { getExportFileName } from './formatters';

export const exportToCsv = <T extends object>(
  data: T[],
  columns: { key: keyof T; label: string }[],
  moduleName: string
): void => {
  const rows = data.map((row) =>
    columns.reduce(
      (acc, col) => {
        acc[col.label] = String(row[col.key] ?? '');
        return acc;
      },
      {} as Record<string, string>
    )
  );

  const csv = Papa.unparse(rows, { header: true });
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = getExportFileName(moduleName, 'csv');
  link.click();
  URL.revokeObjectURL(url);
};

export const parseCsvFile = async (file: File): Promise<{ headers: string[]; rows: Record<string, string>[] }> => {
  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        if (!result.data.length) {
          reject(new Error('File CSV trống'));
          return;
        }
        const headers = result.meta.fields ?? [];
        resolve({ headers, rows: result.data });
      },
      error: (err) => reject(new Error(err.message)),
    });
  });
};
