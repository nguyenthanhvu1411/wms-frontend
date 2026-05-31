import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { CheckCircle, Search, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatDateTime } from '../../utils/formatters';
import { cycleCountsApi, type CycleCountDto } from '../../api/operations.api';

const CycleCountList = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);

  const query = useQuery({
    queryKey: ['cycleCounts', pageIndex, pageSize],
    queryFn: () => cycleCountsApi.list({ page: pageIndex + 1, pageSize }),
  });

  const filtered = (query.data?.items || []).filter((item) => {
    const keyword = search.toLowerCase();
    return item.warehouseName.toLowerCase().includes(keyword) || String(item.id).includes(keyword);
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, action }: { id: number; action: 'approve' | 'cancel' }) =>
      action === 'approve' ? cycleCountsApi.approve(id) : cycleCountsApi.cancel(id),
    onSuccess: () => {
      toast.success('Thao tác kiểm kê thành công.');
      queryClient.invalidateQueries({ queryKey: ['cycleCounts'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Thao tác kiểm kê thất bại.'),
  });

  const columns: ColumnDef<CycleCountDto>[] = [
    { accessorKey: 'id', header: 'Mã phiên', cell: (i) => <span className="font-mono font-bold text-blue-600">CC-{String(i.getValue()).padStart(5, '0')}</span> },
    { accessorKey: 'warehouseName', header: 'Kho' },
    { accessorKey: 'lineCount', header: 'Số dòng' },
    { accessorKey: 'countDate', header: 'Ngày kiểm kê', cell: (i) => formatDateTime(i.getValue() as string) },
    { accessorKey: 'createdAt', header: 'Ngày tạo', cell: (i) => formatDateTime(i.getValue() as string) },
    { accessorKey: 'status', header: 'Trạng thái', cell: (i) => <StatusBadge status={i.getValue() as string} /> },
    {
      id: 'actions',
      header: 'Thao tác',
      cell: (i) => {
        const item = i.row.original;
        return (
          <div className="flex flex-wrap gap-1">
            {!['Approved', 'Cancelled'].includes(item.status) && <Button size="sm" variant="success" leftIcon={<CheckCircle size={14} />} onClick={() => actionMutation.mutate({ id: item.id, action: 'approve' })}>Duyệt</Button>}
            {!['Approved', 'Cancelled'].includes(item.status) && <Button size="sm" variant="danger" leftIcon={<XCircle size={14} />} onClick={() => actionMutation.mutate({ id: item.id, action: 'cancel' })}>Hủy</Button>}
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader title="Kiểm kê kho" description="Dữ liệu kiểm kê lấy trực tiếp từ backend WMS." />
      <div className="card p-4 mb-6">
        <Input placeholder="Tìm kho hoặc mã phiên..." leftIcon={<Search size={18} />} value={search} onChange={(event) => setSearch(event.target.value)} className="max-w-sm" />
      </div>
      <DataTable columns={columns} data={filtered} isLoading={query.isLoading} pageCount={query.data?.totalPages || 0} pageIndex={pageIndex} pageSize={pageSize} onPaginationChange={(pi, ps) => { setPageIndex(pi); setPageSize(ps); }} onRefresh={() => queryClient.invalidateQueries({ queryKey: ['cycleCounts'] })} />
    </div>
  );
};

export default CycleCountList;
