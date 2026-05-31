import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { type ColumnDef } from '@tanstack/react-table';
import { Eye, Filter, RefreshCcw, Search, SlidersHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { DrawerPanel } from '../../components/ui/DrawerPanel';
import { Select } from '../../components/ui/Select';
import { formatDateTime } from '../../utils/formatters';
import { inventoryRealApi, warehousesApi, type StockBalanceDto } from '../../api/wms.api';

const adjustSchema = z.object({
  adjustmentQty: z.preprocess((value) => Number(value), z.number().refine((value) => value !== 0, 'Số lượng điều chỉnh phải khác 0')),
  reason: z.string().min(1, 'Lý do là bắt buộc'),
});

type AdjustForm = z.infer<typeof adjustSchema>;

const InventoryList = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [selected, setSelected] = useState<StockBalanceDto | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);

  const warehousesQuery = useQuery({ queryKey: ['warehouses'], queryFn: warehousesApi.list });
  const query = useQuery({
    queryKey: ['inventory-stock', pageIndex, pageSize, search, warehouseId],
    queryFn: () => inventoryRealApi.stock({
      page: pageIndex + 1,
      pageSize,
      search: search || undefined,
      warehouseId: warehouseId ? Number(warehouseId) : undefined,
    }),
  });

  const adjustForm = useForm<AdjustForm>({
    resolver: zodResolver(adjustSchema) as never,
    defaultValues: { adjustmentQty: 1, reason: '' },
  });

  const adjustMutation = useMutation({
    mutationFn: ({ item, data }: { item: StockBalanceDto; data: AdjustForm }) => inventoryRealApi.adjust({
      productId: item.productId,
      locationId: item.locationId,
      lotNumber: item.lotNumber,
      expiryDate: item.expiryDate,
      adjustmentQty: data.adjustmentQty,
      reason: data.reason,
    }),
    onSuccess: () => {
      toast.success('Điều chỉnh tồn kho thành công.');
      setIsAdjustOpen(false);
      queryClient.invalidateQueries({ queryKey: ['inventory-stock'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Điều chỉnh tồn kho thất bại.'),
  });

  const handleOpenAdjust = (item: StockBalanceDto) => {
    setSelected(item);
    adjustForm.reset({ adjustmentQty: 1, reason: '' });
    setIsAdjustOpen(true);
  };

  const columns: ColumnDef<StockBalanceDto>[] = [
    { accessorKey: 'productSKU', header: 'SKU', cell: (i) => <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded font-semibold">{i.getValue() as string}</span> },
    { accessorKey: 'productName', header: 'Tên sản phẩm', cell: (i) => <button className="font-medium text-slate-700 hover:text-blue-600 text-left max-w-[240px] truncate" onClick={() => { setSelected(i.row.original); setIsDetailOpen(true); }}>{i.getValue() as string}</button> },
    { accessorKey: 'warehouseName', header: 'Kho' },
    { accessorKey: 'locationCode', header: 'Vị trí', cell: (i) => <span className="font-mono text-xs bg-blue-50 border border-blue-200 text-blue-700 px-2 py-0.5 rounded font-semibold">{i.getValue() as string}</span> },
    { accessorKey: 'lotNumber', header: 'Lot', cell: (i) => i.getValue() || '—' },
    { accessorKey: 'expiryDate', header: 'Hạn dùng', cell: (i) => formatDateTime(i.getValue() as string | null) },
    { accessorKey: 'qtyOnHand', header: 'Tồn thực tế', cell: (i) => <span className="font-bold text-slate-800">{i.getValue() as number}</span> },
    { accessorKey: 'qtyReserved', header: 'Đã giữ' },
    { accessorKey: 'qtyAvailable', header: 'Khả dụng', cell: (i) => <span className="font-bold text-emerald-600">{i.getValue() as number}</span> },
    { id: 'actions', header: 'Thao tác', cell: (i) => (
      <div className="flex gap-1">
        <Button size="sm" variant="ghost" leftIcon={<Eye size={14} />} onClick={() => { setSelected(i.row.original); setIsDetailOpen(true); }}>Chi tiết</Button>
        <Button size="sm" variant="outline" leftIcon={<SlidersHorizontal size={14} />} onClick={() => handleOpenAdjust(i.row.original)}>Điều chỉnh</Button>
      </div>
    ) },
  ];

  return (
    <div>
      <PageHeader
        title="Quản lý tồn kho"
        description="Theo dõi tồn kho realtime từ backend WMS theo kho, vị trí, lô hàng."
        actions={<Button variant="outline" leftIcon={<RefreshCcw size={16} />} onClick={() => queryClient.invalidateQueries({ queryKey: ['inventory-stock'] })}>Đồng bộ tồn kho</Button>}
      />
      <div className="card p-4 mb-6 flex gap-4 flex-wrap">
        <Input placeholder="Tìm SKU, tên sản phẩm..." leftIcon={<Search size={18} />} value={search} onChange={(e) => { setSearch(e.target.value); setPageIndex(0); }} className="max-w-sm" />
        <Select
          className="max-w-xs"
          options={[{ value: '', label: 'Tất cả kho' }, ...(warehousesQuery.data || []).map((item) => ({ value: item.id, label: item.name }))]}
          value={warehouseId}
          onChange={(e) => { setWarehouseId(e.target.value); setPageIndex(0); }}
        />
        <Button variant="outline" leftIcon={<Filter size={16} />} onClick={() => { setSearch(''); setWarehouseId(''); }}>Xóa lọc</Button>
      </div>
      <DataTable columns={columns} data={query.data?.items || []} isLoading={query.isLoading} pageCount={query.data?.totalPages || 0} pageIndex={pageIndex} pageSize={pageSize} onPaginationChange={(pi, ps) => { setPageIndex(pi); setPageSize(ps); }} onRefresh={() => queryClient.invalidateQueries({ queryKey: ['inventory-stock'] })} />

      <Modal isOpen={isAdjustOpen} onClose={() => setIsAdjustOpen(false)} title={`Điều chỉnh tồn kho: ${selected?.productSKU ?? ''}`} size="sm"
        footer={<><Button variant="secondary" onClick={() => setIsAdjustOpen(false)}>Hủy</Button><Button onClick={adjustForm.handleSubmit((data) => selected && adjustMutation.mutate({ item: selected, data }))} isLoading={adjustMutation.isPending}>Xác nhận điều chỉnh</Button></>}>
        <div className="space-y-4">
          <div className="flex gap-3 p-3 bg-slate-50 rounded-lg">
            <div className="flex-1 text-center"><p className="text-xs text-slate-500">Tồn hiện tại</p><p className="text-xl font-bold text-slate-700">{selected?.qtyOnHand}</p></div>
            <div className="flex-1 text-center"><p className="text-xs text-slate-500">Khả dụng</p><p className="text-xl font-bold text-emerald-600">{selected?.qtyAvailable}</p></div>
          </div>
          <Input label="Số lượng điều chỉnh" type="number" required error={adjustForm.formState.errors.adjustmentQty?.message} {...adjustForm.register('adjustmentQty')} />
          <Input label="Lý do điều chỉnh" placeholder="VD: Kiểm kê lệch, hàng hỏng..." required error={adjustForm.formState.errors.reason?.message} {...adjustForm.register('reason')} />
          <p className="text-xs text-slate-500">Nhập số dương để tăng tồn, số âm để giảm tồn.</p>
        </div>
      </Modal>

      <DrawerPanel isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title={selected?.productName || ''} subtitle={`SKU: ${selected?.productSKU}`} width="md"
        footer={<><Button variant="secondary" onClick={() => setIsDetailOpen(false)}>Đóng</Button><Button variant="outline" leftIcon={<SlidersHorizontal size={16} />} onClick={() => { setIsDetailOpen(false); if (selected) handleOpenAdjust(selected); }}>Điều chỉnh tồn kho</Button></>}>
        {selected && (
          <div className="space-y-5">
            <div className="p-4 bg-slate-50 rounded-xl">
              <p className="detail-label mb-2">Vị trí kho</p>
              <div className="flex items-center gap-3">
                <span className="font-mono text-lg font-bold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-lg">{selected.locationCode}</span>
                <span className="text-sm text-slate-500">{selected.warehouseName}</span>
              </div>
            </div>
            <div className="detail-section">
              <h4 className="font-semibold text-slate-700 mb-3">Số lượng tồn kho</h4>
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-slate-50 rounded-lg text-center"><p className="detail-label">Tồn thực tế</p><p className="text-2xl font-bold text-slate-700">{selected.qtyOnHand}</p></div>
                <div className="p-3 bg-emerald-50 rounded-lg text-center"><p className="detail-label">Khả dụng</p><p className="text-2xl font-bold text-emerald-600">{selected.qtyAvailable}</p></div>
                <div className="p-3 bg-amber-50 rounded-lg text-center"><p className="detail-label">Đã giữ</p><p className="text-2xl font-bold text-amber-600">{selected.qtyReserved}</p></div>
              </div>
            </div>
            <div><p className="detail-label">Cập nhật lần cuối</p><p className="detail-value">{formatDateTime(selected.lastTransactionDate)}</p></div>
          </div>
        )}
      </DrawerPanel>
    </div>
  );
};

export default InventoryList;
