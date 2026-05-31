import { FileDown } from 'lucide-react';
import { Button } from '../ui/Button';
import { downloadImportTemplate } from '../../utils/templateGenerator';
import type { ImportColumn } from '../../utils/importParser';

interface DownloadTemplateButtonProps {
  moduleName: string;
  columns: ImportColumn[];
}

export const DownloadTemplateButton = ({ moduleName, columns }: DownloadTemplateButtonProps) => (
  <Button variant="outline" leftIcon={<FileDown size={16} />} onClick={() => downloadImportTemplate(moduleName, columns)}>
    Tải file mẫu
  </Button>
);
