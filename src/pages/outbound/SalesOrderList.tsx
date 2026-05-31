import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { CheckCircle, Eye, Search, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { DrawerPanel } from '../../components/ui/DrawerPanel';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { salesOrdersApi, type SalesOrderDetailDto, type SalesOrderDto } from '../../api/operations.api';

const SalesOrderList = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const query = useQuery({
    queryKey: ['salesOrders', pageIndex, pageSize, search],
    queryFn: () => salesOrdersApi.list({ page: pageIndex + 1, pageSize, search: search || undefined, customerName: search || undefined }),
  });
  const detailQuery = useQuery({
    queryKey: ['salesOrder', selectedId],
    enabled: selectedId != null && isDetailOpen,
    queryFn: () => salesOrdersApi.getById(selectedId as number),
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, action }: { id: number; action: 'confirm' | 'cancel' }) =>
      action === 'confirm' ? salesOrdersApi.confirm(id) : salesOrdersApi.cancel(id, 'Hủy từ màn hình quản trị'),
    onSuccess: () => {
      toast.success('Thao tác Sales Order thành công.');
      queryClient.invalidateQueries({ queryKey: ['salesOrders'] });
      queryClient.invalidateQueries({ queryKey: ['salesOrder', selectedId] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Thao tác Sales Order thất bại.'),
  });

  const openDetail = (order: SalesOrderDto) => {
    setSelectedId(order.id);
    setIsDetailOpen(true);
  };

  const columns: ColumnDef<SalesOrderDto>[] = [
    { accessorKey: 'soNumber', header: 'Số SO', cell: (i) => <button className="font-bold text-blue-600 hover:underline" onClick={() => openDetail(i.row.original)}>{i.getValue() as string}</button> },
    { accessorKey: 'customerName', header: 'Khách hàng' },
    { accessorKey: 'warehouseName', header: 'Kho xuất' },
    { accessorKey: 'totalAmount', header: 'Tổng tiền', cell: (i) => <span className="font-semibold text-blue-700">{formatCurrency(i.getValue() as number)}</span> },
    { accessorKey: 'requiredDeliveryDate', header: 'Ngày giao', cell: (i) => i.getValue() ? formatDateTime(i.getValue() as string) : '—' },
    { accessorKey: 'status', header: 'Trạng thái', cell: (i) => <StatusBadge status={i.getValue() as string} /> },
    {
      id: 'actions',
      header: 'Thao tác',
      cell: (i) => {
        const order = i.row.original;
        return (
          <div className="flex flex-wrap gap-1">
            <Button size="sm" variant="ghost" leftIcon={<Eye size={14} />} onClick={() => openDetail(order)}>Chi tiết</Button>
            {order.status === 'Draft' && <Button size="sm" variant="success" leftIcon={<CheckCircle size={14} />} onClick={() => actionMutation.mutate({ id: order.id, action: 'confirm' })}>Duyệt</Button>}
            {['Draft', 'Confirmed'].includes(order.status) && <Button size="sm" variant="danger" leftIcon={<XCircle size={14} />} onClick={() => actionMutation.mutate({ id: order.id, action: 'cancel' })}>Hủy</Button>}
          </div>
        );
      },
    },
  ];

  const selected = detailQuery.data as SalesOrderDetailDto | undefined;

  return (
    <div>
      <PageHeader title="Sales Orders (SO)" description="Dữ liệu đơn bán hàng lấy trực tiếp từ backend WMS." />
      <div className="card p-4 mb-6">
        <Input placeholder="Tìm số SO, khách hàng..." leftIcon={<Search size={18} />} value={search} onChange={(event) => { setSearch(event.target.value); setPageIndex(0); }} className="max-w-sm" />
      </div>
      <DataTable columns={columns} data={query.data?.items || []} isLoading={query.isLoading} pageCount={query.data?.totalPages || 0} pageIndex={pageIndex} pageSize={pageSize} onPaginationChange={(pi, ps) => { setPageIndex(pi); setPageSize(ps); }} onRefresh={() => queryClient.invalidateQueries({ queryKey: ['salesOrders'] })} />

      <DrawerPanel isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title={selected?.soNumber || 'Chi tiết SO'} subtitle={selected?.customerName} width="lg">
        {detailQuery.isLoading && <p className="text-sm text-slate-500">Đang tải chi tiết...</p>}
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4">
              <div><p className="detail-label">Trạng thái</p><StatusBadge status={selected.status} className="mt-1" /></div>
              <div><p className="detail-label">Tổng tiền</p><p className="detail-value text-blue-700">{formatCurrency(selected.totalAmount)}</p></div>
              <div><p className="detail-label">Kho xuất</p><p className="detail-value">{selected.warehouseName}</p></div>
              <div><p className="detail-label">Địa chỉ giao</p><p className="detail-value">{selected.shippingAddress}</p></div>
            </div>
            <div className="rounded-lg border border-slate-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead><tr className="bg-slate-50 text-xs font-semibold uppercase text-slate-500"><th className="px-3 py-2 text-left">SKU / Tên</th><th className="px-3 py-2 text-right">SL đặt</th><th className="px-3 py-2 text-right">Đã pick</th><th className="px-3 py-2 text-right">Thành tiền</th></tr></thead>
                <tbody>
                  {selected.lines.map((line) => (
                    <tr key={line.id} className="border-t border-slate-100">
                      <td className="px-3 py-2"><p className="font-semibold">{line.sku}</p><p className="text-xs text-slate-500">{line.productName}</p></td>
                      <td className="px-3 py-2 text-right">{line.orderedQty}</td>
                      <td className="px-3 py-2 text-right">{line.pickedQty}</td>
                      <td className="px-3 py-2 text-right font-semibold text-blue-700">{formatCurrency(line.totalPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </DrawerPanel>
    </div>
  );
};

export default SalesOrderList;
