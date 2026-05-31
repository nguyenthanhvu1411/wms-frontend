import { generateTemplate } from './exportExcel';
import type { ImportColumn } from './importParser';

export const downloadImportTemplate = (moduleName: string, columns: ImportColumn[]) => {
  generateTemplate(
    columns.map((column) => ({
      key: column.key,
      label: column.label,
      required: column.required,
      example: column.required ? `Mẫu ${column.label}` : '',
    })),
    moduleName
  );
};
