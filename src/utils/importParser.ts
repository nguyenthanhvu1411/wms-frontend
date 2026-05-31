import { parseCsvFile } from './exportCsv';
import { parseExcelFile } from './exportExcel';

export interface ImportColumn {
  key: string;
  label: string;
  required?: boolean;
}

export interface ImportPreview {
  headers: string[];
  rows: Record<string, string>[];
  errors: { row: number; message: string }[];
}

export const parseImportFile = async (file: File, columns: ImportColumn[]): Promise<ImportPreview> => {
  if (!file.size) throw new Error('Không được import file rỗng.');

  const extension = file.name.split('.').pop()?.toLowerCase();
  if (!extension || !['xlsx', 'xls', 'csv'].includes(extension)) {
    throw new Error('Định dạng file không hợp lệ. Vui lòng chọn .xlsx, .xls hoặc .csv.');
  }

  const parsed = extension === 'csv' ? await parseCsvFile(file) : await parseExcelFile(file);
  const requiredLabels = columns.filter((c) => c.required).map((c) => c.label);
  const missingColumns = requiredLabels.filter((label) => !parsed.headers.includes(label));

  const errors = missingColumns.map((label) => ({
    row: 1,
    message: `Thiếu cột bắt buộc: ${label}`,
  }));

  parsed.rows.forEach((row, index) => {
    requiredLabels.forEach((label) => {
      if (!String(row[label] ?? '').trim()) {
        errors.push({ row: index + 2, message: `Cột "${label}" không được để trống.` });
      }
    });
  });

  if (!parsed.rows.length) errors.push({ row: 1, message: 'File không có dòng dữ liệu.' });

  return { headers: parsed.headers, rows: parsed.rows, errors };
};
