import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Building2, Eye, MapPin, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { DrawerPanel } from '../../components/ui/DrawerPanel';
import {
  getWarehouseTypeLabel,
  warehouseApi,
  warehouseTypeOptions,
  type WarehouseDto,
  type WarehouseFormValues,
  type WarehouseTypeValue,
} from '../../api/warehouse.api';

const nullableNumber = () =>
  z.preprocess((value) => (value === '' || value == null ? null : Number(value)), z.number().nullable());

const warehouseSchema = z.object({
  code: z.string().min(1, 'Mã kho là bắt buộc'),
  name: z.string().min(1, 'Tên kho là bắt buộc'),
  type: z.preprocess((value) => Number(value), z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)])),
  address: z.string().optional(),
  city: z.string().optional(),
  province: z.string().optional(),
  phoneNumber: z.string().optional(),
  totalArea: nullableNumber(),
  storageCapacity: nullableNumber(),
  isActive: z.boolean(),
});

type WarehouseForm = z.infer<typeof warehouseSchema>;

const defaultValues: WarehouseForm = {
  code: '',
  name: '',
  type: 1,
  address: '',
  city: '',
  province: '',
  phoneNumber: '',
  totalArea: null,
  storageCapacity: null,
  isActive: true,
};

const toFormValues = (warehouse: WarehouseDto): WarehouseForm => ({
  code: warehouse.code,
  name: warehouse.name,
  type: warehouse.type,
  address: warehouse.address ?? '',
  city: warehouse.city ?? '',
  province: warehouse.province ?? '',
  phoneNumber: warehouse.phoneNumber ?? '',
  totalArea: warehouse.totalArea,
  storageCapacity: warehouse.storageCapacity,
  isActive: warehouse.isActive,
});

const WarehouseFormFields = ({ form, isEdit }: { form: ReturnType<typeof useForm<WarehouseForm>>; isEdit?: boolean }) => (
  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
    <Input label="Mã kho" required disabled={isEdit} error={form.formState.errors.code?.message} {...form.register('code')} />
    <Input label="Tên kho" required error={form.formState.errors.name?.message} {...form.register('name')} />
    <Select
      label="Loại kho"
      required
      options={warehouseTypeOptions}
      error={form.formState.errors.type?.message}
      {...form.register('type', { valueAsNumber: true })}
    />
    <Input label="Số điện thoại" error={form.formState.errors.phoneNumber?.message} {...form.register('phoneNumber')} />
    <div className="md:col-span-2">
      <Input label="Địa chỉ" error={form.formState.errors.address?.message} {...form.register('address')} />
    </div>
    <Input label="Thành phố" {...form.register('city')} />
    <Input label="Tỉnh/Thành" {...form.register('province')} />
    <Input label="Diện tích" type="number" step="0.01" error={form.formState.errors.totalArea?.message} {...form.register('totalArea')} />
    <Input label="Sức chứa" type="number" step="0.01" error={form.formState.errors.storageCapacity?.message} {...form.register('storageCapacity')} />
    <label className="flex items-center gap-2 text-sm text-slate-700">
      <input type="checkbox" className="h-4 w-4" {...form.register('isActive')} />
      Đang hoạt động
    </label>
  </div>
);

const WarehouseList = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selected, setSelected] = useState<WarehouseDto | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const query = useQuery({ queryKey: ['warehouses'], queryFn: warehouseApi.getAll });
  const filteredData = (query.data || []).filter((item) => {
    const keyword = searchTerm.toLowerCase();
    return item.name.toLowerCase().includes(keyword) || item.code.toLowerCase().includes(keyword);
  });

  const createForm = useForm<WarehouseForm>({ resolver: zodResolver(warehouseSchema) as never, defaultValues });
  const editForm = useForm<WarehouseForm>({ resolver: zodResolver(warehouseSchema) as never, defaultValues });

  const createMutation = useMutation({
    mutationFn: (data: WarehouseFormValues) => warehouseApi.create(data),
    onSuccess: () => {
      toast.success('Đã tạo kho thành công.');
      setIsCreateOpen(false);
      createForm.reset(defaultValues);
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Tạo kho thất bại.'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: WarehouseFormValues }) => warehouseApi.update(id, data),
    onSuccess: () => {
      toast.success('Đã cập nhật kho thành công.');
      setIsEditOpen(false);
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Cập nhật kho thất bại.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => warehouseApi.delete(id),
    onSuccess: () => {
      toast.success('Đã xóa kho.');
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Xóa kho thất bại.'),
  });

  const openEdit = (warehouse: WarehouseDto) => {
    setSelected(warehouse);
    editForm.reset(toFormValues(warehouse));
    setIsEditOpen(true);
  };

  const columns: ColumnDef<WarehouseDto>[] = [
    { accessorKey: 'code', header: 'Mã kho', cell: (info) => <span className="font-bold text-blue-600">{info.getValue() as string}</span> },
    {
      accessorKey: 'name',
      header: 'Tên kho',
      cell: (info) => (
        <button className="font-medium text-slate-700 hover:text-blue-600" onClick={() => { setSelected(info.row.original); setIsDetailOpen(true); }}>
          {info.getValue() as string}
        </button>
      ),
    },
    { accessorKey: 'type', header: 'Loại kho', cell: (info) => getWarehouseTypeLabel(info.getValue() as WarehouseTypeValue) },
    { accessorKey: 'phoneNumber', header: 'Điện thoại', cell: (info) => info.getValue() || '—' },
    { accessorKey: 'totalArea', header: 'Diện tích', cell: (info) => info.getValue() ?? '—' },
    { accessorKey: 'storageCapacity', header: 'Sức chứa', cell: (info) => info.getValue() ?? '—' },
    { accessorKey: 'isActive', header: 'Trạng thái', cell: (info) => <StatusBadge status={(info.getValue() as boolean) ? 'Active' : 'Inactive'} /> },
    {
      id: 'actions',
      header: 'Thao tác',
      cell: (info) => (
        <div className="flex items-center gap-1">
          <button onClick={() => { setSelected(info.row.original); setIsDetailOpen(true); }} className="p-1.5 text-slate-500 hover:bg-slate-100 rounded" title="Chi tiết"><Eye size={15} /></button>
          <button onClick={() => openEdit(info.row.original)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Sửa"><Pencil size={15} /></button>
          <button onClick={() => deleteMutation.mutate(info.row.original.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded" title="Xóa"><Trash2 size={15} /></button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Quản lý kho bãi"
        description="Dữ liệu kho lấy trực tiếp từ backend WMS."
        actions={<Button leftIcon={<Plus size={16} />} onClick={() => { createForm.reset(defaultValues); setIsCreateOpen(true); }}>Thêm kho mới</Button>}
      />
      <div className="card p-4 mb-6">
        <Input placeholder="Tìm kiếm theo mã, tên kho..." leftIcon={<Search size={18} />} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="max-w-sm" />
      </div>

      <DataTable columns={columns} data={filteredData} isLoading={query.isLoading} onRefresh={() => queryClient.invalidateQueries({ queryKey: ['warehouses'] })} />

      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Thêm kho mới"
        size="lg"
        footer={<><Button variant="secondary" onClick={() => setIsCreateOpen(false)}>Hủy</Button><Button onClick={createForm.handleSubmit((data) => createMutation.mutate(data))} isLoading={createMutation.isPending}>Tạo kho</Button></>}
      >
        <WarehouseFormFields form={createForm} />
      </Modal>

      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title={`Chỉnh sửa: ${selected?.name ?? ''}`}
        size="lg"
        footer={<><Button variant="secondary" onClick={() => setIsEditOpen(false)}>Hủy</Button><Button onClick={editForm.handleSubmit((data) => selected && updateMutation.mutate({ id: selected.id, data }))} isLoading={updateMutation.isPending}>Lưu thay đổi</Button></>}
      >
        <WarehouseFormFields form={editForm} isEdit />
      </Modal>

      <DrawerPanel
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title={selected?.name || ''}
        subtitle={selected?.code}
        width="md"
        footer={<><Button variant="secondary" onClick={() => setIsDetailOpen(false)}>Đóng</Button>{selected && <Button onClick={() => { setIsDetailOpen(false); openEdit(selected); }}><Pencil size={16} />Chỉnh sửa</Button>}</>}
      >
        {selected && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 p-4 bg-blue-50 rounded-xl">
              <div className="flex items-center gap-3">
                <Building2 size={32} className="text-blue-600" />
                <div><p className="detail-label">Loại kho</p><p className="detail-value">{getWarehouseTypeLabel(selected.type)}</p></div>
              </div>
              <div><p className="detail-label">Trạng thái</p><StatusBadge status={selected.isActive ? 'Active' : 'Inactive'} className="mt-1" /></div>
            </div>
            <div className="detail-section">
              <h4 className="font-semibold text-slate-700 mb-3 flex items-center gap-2"><MapPin size={16} /> Thông tin kho</h4>
              <div className="space-y-3">
                <div><p className="detail-label">Địa chỉ</p><p className="detail-value">{selected.address || '—'}</p></div>
                <div><p className="detail-label">Thành phố/Tỉnh</p><p className="detail-value">{[selected.city, selected.province].filter(Boolean).join(', ') || '—'}</p></div>
                <div><p className="detail-label">Điện thoại</p><p className="detail-value">{selected.phoneNumber || '—'}</p></div>
                <div><p className="detail-label">Diện tích</p><p className="detail-value">{selected.totalArea ?? '—'}</p></div>
                <div><p className="detail-label">Sức chứa</p><p className="detail-value">{selected.storageCapacity ?? '—'}</p></div>
              </div>
            </div>
          </div>
        )}
      </DrawerPanel>
    </div>
  );
};

export default WarehouseList;
