import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { Play, Search, Truck, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatDateTime } from '../../utils/formatters';
import { pickingOrdersApi, type PickingOrderDto } from '../../api/operations.api';

const PickingOrderList = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);

  const query = useQuery({
    queryKey: ['pickingOrders', pageIndex, pageSize],
    queryFn: () => pickingOrdersApi.list({ page: pageIndex + 1, pageSize }),
  });

  const filtered = (query.data?.items || []).filter((item) => {
    const keyword = search.toLowerCase();
    return item.pickingNumber.toLowerCase().includes(keyword) || item.soNumber.toLowerCase().includes(keyword) || (item.assignedUserName || '').toLowerCase().includes(keyword);
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, action }: { id: number; action: 'start' | 'ship' | 'deliver' | 'cancel' }) => {
      if (action === 'start') return pickingOrdersApi.start(id);
      if (action === 'ship') return pickingOrdersApi.ship(id);
      if (action === 'deliver') return pickingOrdersApi.deliver(id);
      return pickingOrdersApi.cancel(id, 'Hủy từ màn hình quản trị');
    },
    onSuccess: () => {
      toast.success('Thao tác Picking Order thành công.');
      queryClient.invalidateQueries({ queryKey: ['pickingOrders'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Thao tác Picking Order thất bại.'),
  });

  const columns: ColumnDef<PickingOrderDto>[] = [
    { accessorKey: 'pickingNumber', header: 'Mã picking', cell: (i) => <span className="font-bold text-blue-600">{i.getValue() as string}</span> },
    { accessorKey: 'soNumber', header: 'SO tham chiếu' },
    { accessorKey: 'warehouseName', header: 'Kho xuất' },
    { accessorKey: 'assignedUserName', header: 'Người phụ trách', cell: (i) => i.getValue() || 'Chưa phân công' },
    { accessorKey: 'lineCount', header: 'Số dòng' },
    { accessorKey: 'createdAt', header: 'Ngày tạo', cell: (i) => formatDateTime(i.getValue() as string) },
    { accessorKey: 'status', header: 'Trạng thái', cell: (i) => <StatusBadge status={i.getValue() as string} /> },
    {
      id: 'actions',
      header: 'Thao tác',
      cell: (i) => {
        const order = i.row.original;
        return (
          <div className="flex flex-wrap gap-1">
            {order.status === 'Assigned' && <Button size="sm" variant="primary" leftIcon={<Play size={14} />} onClick={() => actionMutation.mutate({ id: order.id, action: 'start' })}>Bắt đầu</Button>}
            {['Picked', 'Packing', 'ReadyToShip'].includes(order.status) && <Button size="sm" variant="primary" leftIcon={<Truck size={14} />} onClick={() => actionMutation.mutate({ id: order.id, action: 'ship' })}>Xuất kho</Button>}
            {order.status === 'Shipped' && <Button size="sm" variant="success" onClick={() => actionMutation.mutate({ id: order.id, action: 'deliver' })}>Đã giao</Button>}
            {!['Delivered', 'Cancelled'].includes(order.status) && <Button size="sm" variant="danger" leftIcon={<XCircle size={14} />} onClick={() => actionMutation.mutate({ id: order.id, action: 'cancel' })}>Hủy</Button>}
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader title="Phiếu nhặt hàng" description="Dữ liệu picking lấy trực tiếp từ backend WMS." />
      <div className="card p-4 mb-6">
        <Input placeholder="Tìm mã picking, SO, nhân viên..." leftIcon={<Search size={18} />} value={search} onChange={(event) => setSearch(event.target.value)} className="max-w-sm" />
      </div>
      <DataTable columns={columns} data={filtered} isLoading={query.isLoading} pageCount={query.data?.totalPages || 0} pageIndex={pageIndex} pageSize={pageSize} onPaginationChange={(pi, ps) => { setPageIndex(pi); setPageSize(ps); }} onRefresh={() => queryClient.invalidateQueries({ queryKey: ['pickingOrders'] })} />
    </div>
  );
};

export default PickingOrderList;
