import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { Download, Search } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { reportsApi, type AuditLogDto } from '../../api/operations.api';

const AuditLog = () => {
  const [search, setSearch] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);

  const query = useQuery({
    queryKey: ['auditLogs', pageIndex, pageSize, search],
    queryFn: () => reportsApi.auditTrail({ page: pageIndex + 1, pageSize, search: search || undefined }),
  });

  const columns: ColumnDef<AuditLogDto>[] = [
    { accessorKey: 'changedAt', header: 'Thời gian', cell: (i) => <span className="text-slate-600 text-sm whitespace-nowrap">{new Date(i.getValue() as string).toLocaleString('vi-VN')}</span> },
    { accessorKey: 'changedByName', header: 'Người dùng', cell: (i) => <span className="font-semibold text-slate-800">{i.getValue() as string}</span> },
    { accessorKey: 'module', header: 'Module', cell: (i) => i.getValue() || '—' },
    { accessorKey: 'entityName', header: 'Entity' },
    { accessorKey: 'entityId', header: 'Entity ID' },
    { accessorKey: 'action', header: 'Hành động', cell: (i) => <span className="font-mono text-xs">{i.getValue() as string}</span> },
    { accessorKey: 'ipAddress', header: 'IP', cell: (i) => <span className="text-slate-500 text-xs font-mono">{(i.getValue() as string | null) || '—'}</span> },
  ];

  return (
    <div>
      <PageHeader title="Audit Log" description="Lịch sử thao tác lấy trực tiếp từ backend WMS." actions={<Button variant="outline" leftIcon={<Download size={16} />}>Xuất log</Button>} />
      <div className="card p-4 mb-6">
        <Input placeholder="Tìm user, action, module..." leftIcon={<Search size={18} />} value={search} onChange={(event) => { setSearch(event.target.value); setPageIndex(0); }} className="max-w-md" />
      </div>
      <DataTable columns={columns} data={query.data?.items || []} isLoading={query.isLoading} pageCount={query.data?.totalPages || 0} pageIndex={pageIndex} pageSize={pageSize} onPaginationChange={(pi, ps) => { setPageIndex(pi); setPageSize(ps); }} />
    </div>
  );
};

export default AuditLog;
