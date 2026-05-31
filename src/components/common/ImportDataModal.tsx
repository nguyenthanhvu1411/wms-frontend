import { useMemo, useState } from 'react';
import { AlertCircle, FileSpreadsheet, UploadCloud } from 'lucide-react';
import { toast } from 'sonner';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { parseImportFile, type ImportColumn, type ImportPreview } from '../../utils/importParser';
import { exportToCsv } from '../../utils/exportCsv';

interface ImportDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  moduleName: string;
  columns: ImportColumn[];
  onConfirm?: (rows: Record<string, string>[]) => Promise<void> | void;
}

export const ImportDataModal = ({ isOpen, onClose, moduleName, columns, onConfirm }: ImportDataModalProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const hasErrors = Boolean(preview?.errors.length);

  const previewRows = useMemo(() => preview?.rows.slice(0, 10) ?? [], [preview]);

  const handleFile = async (nextFile?: File) => {
    if (!nextFile) return;
    setFile(nextFile);
    setIsParsing(true);
    try {
      const result = await parseImportFile(nextFile, columns);
      setPreview(result);
      toast.success('Đã đọc file import.');
    } catch (error) {
      setPreview(null);
      toast.error(error instanceof Error ? error.message : 'Không thể đọc file import.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleConfirm = async () => {
    if (!preview || hasErrors) return;
    await onConfirm?.(preview.rows);
    toast.success(`Import ${preview.rows.length} dòng dữ liệu thành công.`);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Import dữ liệu ${moduleName}`}
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Hủy</Button>
          {hasErrors && preview && (
            <Button
              variant="outline"
              onClick={() => exportToCsv(preview.errors, [{ key: 'row', label: 'Dòng' }, { key: 'message', label: 'Lỗi' }], `${moduleName}_import_errors`)}
            >
              Tải file lỗi
            </Button>
          )}
          <Button onClick={handleConfirm} disabled={!preview || hasErrors} isLoading={isParsing}>
            Xác nhận import
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <label
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center transition hover:border-blue-400 hover:bg-blue-50"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            void handleFile(event.dataTransfer.files[0]);
          }}
        >
          <UploadCloud className="mb-3 text-blue-600" size={34} />
          <span className="text-sm font-semibold text-slate-800">Kéo thả file hoặc chọn từ máy tính</span>
          <span className="mt-1 text-xs text-slate-500">Hỗ trợ .xlsx, .xls, .csv</span>
          <input className="hidden" type="file" accept=".xlsx,.xls,.csv" onChange={(event) => void handleFile(event.target.files?.[0])} />
        </label>

        {file && (
          <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 text-sm">
            <FileSpreadsheet className="text-emerald-600" size={20} />
            <div>
              <div className="font-semibold text-slate-800">{file.name}</div>
              <div className="text-xs text-slate-500">{Math.ceil(file.size / 1024)} KB</div>
            </div>
          </div>
        )}

        {preview && (
          <div className="space-y-4">
            {hasErrors && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <div className="mb-2 flex items-center gap-2 font-semibold"><AlertCircle size={16} /> File có lỗi cần xử lý</div>
                <ul className="max-h-28 space-y-1 overflow-y-auto">
                  {preview.errors.slice(0, 8).map((error, index) => (
                    <li key={`${error.row}-${index}`}>Dòng {error.row}: {error.message}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-max text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>{preview.headers.map((header) => <th key={header} className="px-3 py-2">{header}</th>)}</tr>
                </thead>
                <tbody>
                  {previewRows.map((row, index) => (
                    <tr key={index} className="border-t border-slate-100">
                      {preview.headers.map((header) => <td key={header} className="px-3 py-2 text-slate-700">{row[header]}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
