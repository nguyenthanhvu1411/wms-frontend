import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { ArrowDownToLine, CheckCircle, Eye, Search, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { DrawerPanel } from '../../components/ui/DrawerPanel';
import { formatDateTime } from '../../utils/formatters';
import { goodsReceiptsApi, type GoodsReceiptDetailDto, type GoodsReceiptDto } from '../../api/operations.api';

const InboundReceiptList = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const query = useQuery({
    queryKey: ['inboundReceipts', pageIndex, pageSize],
    queryFn: () => goodsReceiptsApi.list({ page: pageIndex + 1, pageSize }),
  });
  const detailQuery = useQuery({
    queryKey: ['inboundReceipt', selectedId],
    enabled: selectedId != null && isDetailOpen,
    queryFn: () => goodsReceiptsApi.getById(selectedId as number),
  });

  const filtered = (query.data?.items || []).filter((item) => {
    const keyword = search.toLowerCase();
    return item.receiptNumber.toLowerCase().includes(keyword) || (item.poNumber || '').toLowerCase().includes(keyword);
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, action }: { id: number; action: 'start' | 'approve' | 'cancel' }) => {
      if (action === 'start') return goodsReceiptsApi.startReceiving(id);
      if (action === 'approve') return goodsReceiptsApi.approve(id);
      return goodsReceiptsApi.cancel(id, 'Hủy từ màn hình quản trị');
    },
    onSuccess: () => {
      toast.success('Thao tác phiếu nhập thành công.');
      queryClient.invalidateQueries({ queryKey: ['inboundReceipts'] });
      queryClient.invalidateQueries({ queryKey: ['inboundReceipt', selectedId] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Thao tác phiếu nhập thất bại.'),
  });

  const openDetail = (receipt: GoodsReceiptDto) => {
    setSelectedId(receipt.id);
    setIsDetailOpen(true);
  };

  const columns: ColumnDef<GoodsReceiptDto>[] = [
    { accessorKey: 'receiptNumber', header: 'Mã phiếu nhập', cell: (i) => <button className="font-bold text-blue-600 hover:underline" onClick={() => openDetail(i.row.original)}>{i.getValue() as string}</button> },
    { accessorKey: 'poNumber', header: 'PO tham chiếu', cell: (i) => i.getValue() || '—' },
    { accessorKey: 'supplierName', header: 'Nhà cung cấp' },
    { accessorKey: 'warehouseName', header: 'Kho nhận' },
    { accessorKey: 'expectedDate', header: 'Ngày dự kiến', cell: (i) => formatDateTime(i.getValue() as string) },
    { accessorKey: 'status', header: 'Trạng thái', cell: (i) => <StatusBadge status={i.getValue() as string} /> },
    {
      id: 'actions',
      header: 'Thao tác',
      cell: (i) => {
        const r = i.row.original;
        return (
          <div className="flex flex-wrap gap-1">
            <Button size="sm" variant="ghost" leftIcon={<Eye size={14} />} onClick={() => openDetail(r)}>Chi tiết</Button>
            {r.status === 'Draft' && <Button size="sm" variant="primary" leftIcon={<ArrowDownToLine size={14} />} onClick={() => actionMutation.mutate({ id: r.id, action: 'start' })}>Bắt đầu nhận</Button>}
            {!['Completed', 'Cancelled'].includes(r.status) && <Button size="sm" variant="success" leftIcon={<CheckCircle size={14} />} onClick={() => actionMutation.mutate({ id: r.id, action: 'approve' })}>Duyệt</Button>}
            {!['Completed', 'Cancelled'].includes(r.status) && <Button size="sm" variant="danger" leftIcon={<XCircle size={14} />} onClick={() => actionMutation.mutate({ id: r.id, action: 'cancel' })}>Hủy</Button>}
          </div>
        );
      },
    },
  ];

  const selected = detailQuery.data as GoodsReceiptDetailDto | undefined;

  return (
    <div>
      <PageHeader title="Phiếu nhập kho" description="Dữ liệu phiếu nhập lấy trực tiếp từ backend WMS." />
      <div className="card p-4 mb-6">
        <Input placeholder="Tìm mã phiếu, mã PO..." leftIcon={<Search size={18} />} value={search} onChange={(event) => setSearch(event.target.value)} className="max-w-sm" />
      </div>
      <DataTable columns={columns} data={filtered} isLoading={query.isLoading} pageCount={query.data?.totalPages || 0} pageIndex={pageIndex} pageSize={pageSize} onPaginationChange={(pi, ps) => { setPageIndex(pi); setPageSize(ps); }} onRefresh={() => queryClient.invalidateQueries({ queryKey: ['inboundReceipts'] })} />

      <DrawerPanel isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title={selected?.receiptNumber || 'Chi tiết phiếu nhập'} subtitle={selected?.poNumber || selected?.supplierName} width="lg">
        {detailQuery.isLoading && <p className="text-sm text-slate-500">Đang tải chi tiết...</p>}
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4">
              <div><p className="detail-label">Trạng thái</p><StatusBadge status={selected.status} className="mt-1" /></div>
              <div><p className="detail-label">Kho nhận</p><p className="detail-value">{selected.warehouseName}</p></div>
              <div><p className="detail-label">Nhà cung cấp</p><p className="detail-value">{selected.supplierName}</p></div>
              <div><p className="detail-label">Ngày nhận</p><p className="detail-value">{selected.receivedDate ? formatDateTime(selected.receivedDate) : '—'}</p></div>
            </div>
            <div className="rounded-lg border border-slate-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead><tr className="bg-slate-50 text-xs font-semibold uppercase text-slate-500"><th className="px-3 py-2 text-left">SKU / Tên</th><th className="px-3 py-2 text-right">Dự kiến</th><th className="px-3 py-2 text-right">Đã nhận</th><th className="px-3 py-2 text-left">Putaway</th></tr></thead>
                <tbody>
                  {selected.lines.map((line) => (
                    <tr key={line.id} className="border-t border-slate-100">
                      <td className="px-3 py-2"><p className="font-semibold">{line.productSKU}</p><p className="text-xs text-slate-500">{line.productName}</p></td>
                      <td className="px-3 py-2 text-right">{line.expectedQty}</td>
                      <td className="px-3 py-2 text-right">{line.receivedQty}</td>
                      <td className="px-3 py-2">{line.putAwayLocationCode || '—'}</td>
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

export default InboundReceiptList;
