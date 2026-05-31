import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { ArrowRightLeft, CheckCircle, Play, Search, Truck, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatDateTime } from '../../utils/formatters';
import { transferOrdersApi, type TransferOrderDto } from '../../api/operations.api';

const TransferOrderList = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);

  const query = useQuery({
    queryKey: ['transfers', pageIndex, pageSize],
    queryFn: () => transferOrdersApi.list({ page: pageIndex + 1, pageSize }),
  });

  const filtered = (query.data?.items || []).filter((item) => {
    const keyword = search.toLowerCase();
    return item.transferNumber.toLowerCase().includes(keyword) || item.productSKU.toLowerCase().includes(keyword) || item.productName.toLowerCase().includes(keyword);
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, action }: { id: number; action: 'approve' | 'start' | 'complete' | 'cancel' }) => {
      if (action === 'approve') return transferOrdersApi.approve(id);
      if (action === 'start') return transferOrdersApi.start(id);
      if (action === 'complete') return transferOrdersApi.complete(id);
      return transferOrdersApi.cancel(id, 'Hủy từ màn hình quản trị');
    },
    onSuccess: () => {
      toast.success('Thao tác chuyển kho thành công.');
      queryClient.invalidateQueries({ queryKey: ['transfers'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Thao tác chuyển kho thất bại.'),
  });

  const columns: ColumnDef<TransferOrderDto>[] = [
    { accessorKey: 'transferNumber', header: 'Mã lệnh', cell: (i) => <span className="font-bold text-blue-600">{i.getValue() as string}</span> },
    {
      id: 'route',
      header: 'Tuyến vị trí',
      cell: (i) => <div className="flex items-center gap-2 text-sm"><span className="font-mono">{i.row.original.fromLocationCode}</span><ArrowRightLeft size={14} className="text-slate-400" /><span className="font-mono text-emerald-700">{i.row.original.toLocationCode}</span></div>,
    },
    { accessorKey: 'productSKU', header: 'SKU' },
    { accessorKey: 'productName', header: 'Sản phẩm' },
    { accessorKey: 'qty', header: 'Số lượng' },
    { accessorKey: 'createdAt', header: 'Ngày tạo', cell: (i) => formatDateTime(i.getValue() as string) },
    { accessorKey: 'status', header: 'Trạng thái', cell: (i) => <StatusBadge status={i.getValue() as string} /> },
    {
      id: 'actions',
      header: 'Thao tác',
      cell: (i) => {
        const order = i.row.original;
        return (
          <div className="flex flex-wrap gap-1">
            {order.status === 'Pending' && <Button size="sm" variant="success" leftIcon={<CheckCircle size={14} />} onClick={() => actionMutation.mutate({ id: order.id, action: 'approve' })}>Duyệt</Button>}
            {order.status === 'Approved' && <Button size="sm" variant="primary" leftIcon={<Play size={14} />} onClick={() => actionMutation.mutate({ id: order.id, action: 'start' })}>Bắt đầu</Button>}
            {['Approved', 'InProgress'].includes(order.status) && <Button size="sm" variant="primary" leftIcon={<Truck size={14} />} onClick={() => actionMutation.mutate({ id: order.id, action: 'complete' })}>Hoàn tất</Button>}
            {!['Completed', 'Cancelled'].includes(order.status) && <Button size="sm" variant="danger" leftIcon={<XCircle size={14} />} onClick={() => actionMutation.mutate({ id: order.id, action: 'cancel' })}>Hủy</Button>}
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader title="Lệnh chuyển kho" description="Dữ liệu chuyển kho lấy trực tiếp từ backend WMS." />
      <div className="card p-4 mb-6">
        <Input placeholder="Tìm mã lệnh, SKU, sản phẩm..." leftIcon={<Search size={18} />} value={search} onChange={(event) => setSearch(event.target.value)} className="max-w-sm" />
      </div>
      <DataTable columns={columns} data={filtered} isLoading={query.isLoading} pageCount={query.data?.totalPages || 0} pageIndex={pageIndex} pageSize={pageSize} onPaginationChange={(pi, ps) => { setPageIndex(pi); setPageSize(ps); }} onRefresh={() => queryClient.invalidateQueries({ queryKey: ['transfers'] })} />
    </div>
  );
};

export default TransferOrderList;
