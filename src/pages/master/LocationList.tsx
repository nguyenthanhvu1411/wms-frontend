import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { type ColumnDef } from '@tanstack/react-table';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { warehouseApi, type LocationDto, type LocationFormValues, type WarehouseDto } from '../../api/warehouse.api';

interface LocationRow extends LocationDto {
  warehouseName: string;
}

const schema = z.object({
  warehouseId: z.preprocess((value) => Number(value), z.number().min(1, 'Kho là bắt buộc')),
  locationCode: z.string().min(1, 'Mã vị trí là bắt buộc'),
  zone: z.string().min(1, 'Zone là bắt buộc'),
  aisle: z.string().min(1, 'Aisle là bắt buộc'),
  rack: z.string().min(1, 'Rack là bắt buộc'),
  bin: z.string().min(1, 'Bin là bắt buộc'),
  locationType: z.string().min(1),
  maxWeight: z.preprocess((value) => (value === '' ? null : Number(value)), z.number().nullable()),
  capacity: z.preprocess((value) => (value === '' ? 0 : Number(value)), z.number().min(0)),
  width: z.preprocess((value) => (value === '' ? null : Number(value)), z.number().nullable()),
  height: z.preprocess((value) => (value === '' ? null : Number(value)), z.number().nullable()),
  depth: z.preprocess((value) => (value === '' ? null : Number(value)), z.number().nullable()),
  isActive: z.boolean(),
});

type FormType = z.infer<typeof schema>;

const defaultValues: FormType = {
  warehouseId: 0,
  locationCode: '',
  zone: '',
  aisle: '',
  rack: '',
  bin: '',
  locationType: 'Picking',
  maxWeight: null,
  capacity: 0,
  width: null,
  height: null,
  depth: null,
  isActive: true,
};

const typeOptions = [
  { value: 'Picking', label: 'Picking' },
  { value: 'Bulk', label: 'Bulk' },
  { value: 'Receiving', label: 'Receiving' },
  { value: 'Staging', label: 'Staging' },
  { value: 'QC', label: 'QC' },
];

const FormFields = ({ form, warehouses, isEdit }: { form: ReturnType<typeof useForm<FormType>>; warehouses: WarehouseDto[]; isEdit?: boolean }) => (
  <div className="grid grid-cols-1 gap-4">
    <div className="grid grid-cols-2 gap-4">
      <Select label="Kho" required options={warehouses.map((item) => ({ value: item.id, label: `${item.code} - ${item.name}` }))} placeholder="Chọn kho" error={form.formState.errors.warehouseId?.message} {...form.register('warehouseId')} />
      <Input label="Mã vị trí" disabled={isEdit} required error={form.formState.errors.locationCode?.message} {...form.register('locationCode')} />
    </div>
    <div className="grid grid-cols-4 gap-4">
      <Input label="Zone" required error={form.formState.errors.zone?.message} {...form.register('zone')} />
      <Input label="Aisle" required error={form.formState.errors.aisle?.message} {...form.register('aisle')} />
      <Input label="Rack" required error={form.formState.errors.rack?.message} {...form.register('rack')} />
      <Input label="Bin" required error={form.formState.errors.bin?.message} {...form.register('bin')} />
    </div>
    <div className="grid grid-cols-3 gap-4">
      <Select label="Loại vị trí" options={typeOptions} error={form.formState.errors.locationType?.message} {...form.register('locationType')} />
      <Input label="Sức chứa" type="number" error={form.formState.errors.capacity?.message} {...form.register('capacity')} />
      <Input label="Tải trọng tối đa" type="number" error={form.formState.errors.maxWeight?.message} {...form.register('maxWeight')} />
    </div>
    <div className="grid grid-cols-3 gap-4">
      <Input label="Rộng" type="number" {...form.register('width')} />
      <Input label="Cao" type="number" {...form.register('height')} />
      <Input label="Sâu" type="number" {...form.register('depth')} />
    </div>
    <label className="flex items-center gap-2 text-sm text-slate-700">
      <input type="checkbox" className="h-4 w-4" {...form.register('isActive')} />
      Đang hoạt động
    </label>
  </div>
);

const LocationList = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<LocationRow | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const warehousesQuery = useQuery({ queryKey: ['warehouses'], queryFn: warehouseApi.getAll });
  const locationsQuery = useQuery({
    queryKey: ['locations-all'],
    queryFn: () => warehouseApi.getAllLocations(),
  });

  const locationRows: LocationRow[] = (locationsQuery.data || []).map((location) => {
    const warehouse = warehousesQuery.data?.find((item) => item.id === location.warehouseId);
    return { ...location, warehouseName: warehouse?.name ?? `Kho #${location.warehouseId}` };
  });

  const filtered = locationRows.filter((item) => {
    const keyword = search.toLowerCase();
    return item.locationCode.toLowerCase().includes(keyword) || item.warehouseName.toLowerCase().includes(keyword) || item.zone.toLowerCase().includes(keyword);
  });

  const createForm = useForm<FormType>({ resolver: zodResolver(schema) as never, defaultValues });
  const editForm = useForm<FormType>({ resolver: zodResolver(schema) as never, defaultValues });

  const toLocationFormValues = (data: FormType): LocationFormValues => ({
    warehouseId: data.warehouseId,
    locationCode: data.locationCode,
    zone: data.zone,
    aisle: data.aisle,
    rack: data.rack,
    bin: data.bin,
    locationType: data.locationType as LocationFormValues['locationType'],
    maxWeight: data.maxWeight,
    capacity: data.capacity,
    width: data.width,
    height: data.height,
    depth: data.depth,
    isActive: data.isActive,
  });

  const createMutation = useMutation({
    mutationFn: (data: FormType) => warehouseApi.createLocation(toLocationFormValues(data)),
    onSuccess: () => {
      toast.success('Đã tạo vị trí thành công.');
      setIsCreateOpen(false);
      createForm.reset(defaultValues);
      queryClient.invalidateQueries({ queryKey: ['locations-all'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Tạo vị trí thất bại.'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ location, data }: { location: LocationRow; data: FormType }) =>
      warehouseApi.updateLocation(location.warehouseId, location.id, toLocationFormValues(data)),
    onSuccess: () => {
      toast.success('Đã cập nhật vị trí thành công.');
      setIsEditOpen(false);
      queryClient.invalidateQueries({ queryKey: ['locations-all'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Cập nhật vị trí thất bại.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (location: LocationRow) => warehouseApi.deleteLocation(location.warehouseId, location.id),
    onSuccess: () => {
      toast.success('Đã xóa vị trí.');
      queryClient.invalidateQueries({ queryKey: ['locations-all'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Xóa vị trí thất bại.'),
  });

  const openEdit = (location: LocationRow) => {
    setSelected(location);
    editForm.reset({
      warehouseId: location.warehouseId,
      locationCode: location.locationCode,
      zone: location.zone,
      aisle: location.aisle,
      rack: location.rack,
      bin: location.bin,
      locationType: location.locationType,
      maxWeight: location.maxWeight,
      capacity: location.capacity,
      width: location.width,
      height: location.height,
      depth: location.depth,
      isActive: location.isActive,
    });
    setIsEditOpen(true);
  };

  const columns: ColumnDef<LocationRow>[] = [
    { accessorKey: 'locationCode', header: 'Mã vị trí', cell: (i) => <span className="font-mono text-sm bg-blue-50 border border-blue-200 text-blue-700 px-2 py-1 rounded font-bold">{i.getValue() as string}</span> },
    { accessorKey: 'warehouseName', header: 'Kho' },
    { id: 'path', header: 'Đường dẫn', cell: (i) => {
      const l = i.row.original;
      return <span className="font-mono text-xs text-slate-600">{l.zone} / {l.aisle} / {l.rack} / {l.bin}</span>;
    } },
    { accessorKey: 'locationType', header: 'Loại' },
    { accessorKey: 'capacity', header: 'Sức chứa' },
    { accessorKey: 'isActive', header: 'Trạng thái', cell: (i) => <StatusBadge status={(i.getValue() as boolean) ? 'Active' : 'Inactive'} /> },
    { id: 'actions', header: 'Thao tác', cell: (i) => (
      <div className="flex gap-1">
        <button onClick={() => openEdit(i.row.original)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={15} /></button>
        <button onClick={() => deleteMutation.mutate(i.row.original)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button>
      </div>
    ) },
  ];

  return (
    <div>
      <PageHeader
        title="Vị trí lưu trữ"
        description="Danh sách vị trí được lấy từ API theo từng kho."
        actions={<Button leftIcon={<Plus size={16} />} onClick={() => { createForm.reset(defaultValues); setIsCreateOpen(true); }}>Thêm vị trí</Button>}
      />
      <div className="card p-4 mb-6 flex gap-4">
        <Input placeholder="Tìm barcode, tên kho, zone..." leftIcon={<Search size={18} />} value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />
      </div>
      <DataTable columns={columns} data={filtered} isLoading={warehousesQuery.isLoading || locationsQuery.isLoading} onRefresh={() => queryClient.invalidateQueries({ queryKey: ['locations-all'] })} />

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Thêm vị trí lưu trữ" size="lg" footer={<><Button variant="secondary" onClick={() => setIsCreateOpen(false)}>Hủy</Button><Button onClick={createForm.handleSubmit((data) => createMutation.mutate(data))} isLoading={createMutation.isPending}>Lưu</Button></>}>
        <FormFields form={createForm} warehouses={warehousesQuery.data || []} />
      </Modal>
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title={`Chỉnh sửa vị trí: ${selected?.locationCode ?? ''}`} size="lg" footer={<><Button variant="secondary" onClick={() => setIsEditOpen(false)}>Hủy</Button><Button onClick={editForm.handleSubmit((data) => selected && updateMutation.mutate({ location: selected, data }))} isLoading={updateMutation.isPending}>Lưu thay đổi</Button></>}>
        <FormFields form={editForm} warehouses={warehousesQuery.data || []} isEdit />
      </Modal>
    </div>
  );
};

export default LocationList;
