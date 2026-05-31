import { Download } from 'lucide-react';
import { Button } from '../ui/Button';
import { exportToCsv } from '../../utils/exportCsv';
import { exportToExcel } from '../../utils/exportExcel';

interface ExportButtonProps<T extends object> {
  data: T[];
  columns: { key: keyof T; label: string }[];
  moduleName: string;
  type: 'xlsx' | 'csv';
}

export const ExportButton = <T extends object>({ data, columns, moduleName, type }: ExportButtonProps<T>) => (
  <Button
    variant="outline"
    leftIcon={<Download size={16} />}
    onClick={() => (type === 'xlsx' ? exportToExcel(data, columns, moduleName) : exportToCsv(data, columns, moduleName))}
  >
    {type === 'xlsx' ? 'Export Excel' : 'Export CSV'}
  </Button>
);
