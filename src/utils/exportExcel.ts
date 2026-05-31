import * as XLSX from 'xlsx';
import { getExportFileName } from './formatters';

export const exportToExcel = <T extends object>(
  data: T[],
  columns: { key: keyof T; label: string }[],
  moduleName: string
): void => {
  const rows = data.map((row) =>
    columns.reduce(
      (acc, col) => {
        acc[col.label] = (row[col.key] ?? '') as string;
        return acc;
      },
      {} as Record<string, string>
    )
  );

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, moduleName);

  // Auto column width
  const colWidths = columns.map((col) => ({
    wch: Math.max(col.label.length, ...data.map((row) => String(row[col.key] ?? '').length)) + 2,
  }));
  ws['!cols'] = colWidths;

  XLSX.writeFile(wb, getExportFileName(moduleName, 'xlsx'));
};

export const generateTemplate = (
  columns: { key: string; label: string; required?: boolean; example?: string }[],
  moduleName: string
): void => {
  const header = columns.map((c) => c.label + (c.required ? ' *' : ''));
  const example = columns.map((c) => c.example ?? '');

  const ws = XLSX.utils.aoa_to_sheet([header, example]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template');

  ws['!cols'] = columns.map((c) => ({ wch: Math.max(c.label.length + 3, 15) }));

  XLSX.writeFile(wb, `${moduleName}_template.xlsx`);
};

export const parseExcelFile = async (file: File): Promise<{ headers: string[]; rows: Record<string, string>[] }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json<Record<string, string>>(ws, { header: 1 });

        if (!jsonData.length) {
          reject(new Error('File trống, không có dữ liệu'));
          return;
        }

        const headers = (jsonData[0] as unknown as string[]).map(String);
        const rows = jsonData.slice(1).map((row) => {
          const r = row as unknown as string[];
          return headers.reduce(
            (acc, h, i) => {
              acc[h] = String(r[i] ?? '');
              return acc;
            },
            {} as Record<string, string>
          );
        });

        resolve({ headers, rows });
      } catch {
        reject(new Error('Không thể đọc file Excel'));
      }
    };
    reader.onerror = () => reject(new Error('Lỗi đọc file'));
    reader.readAsArrayBuffer(file);
  });
};
