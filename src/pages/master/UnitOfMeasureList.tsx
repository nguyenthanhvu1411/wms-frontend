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
import { uomsApi, type UomDto } from '../../api/wms.api';

const schema = z.object({
  code: z.string().min(1, 'Mã đơn vị là bắt buộc'),
  name: z.string().min(1, 'Tên đơn vị là bắt buộc'),
  baseUomId: z.preprocess((value) => (value === '' || value == null ? null : Number(value)), z.number().nullable()),
  conversionFactor: z.coerce.number().min(0.000001, 'Hệ số quy đổi phải lớn hơn 0'),
  isActive: z.boolean(),
});

type FormType = z.infer<typeof schema>;

const defaultValues: FormType = {
  code: '',
  name: '',
  baseUomId: null,
  conversionFactor: 1,
  isActive: true,
};

const FormFields = ({
  form,
  uoms,
  isEdit,
}: {
  form: ReturnType<typeof useForm<FormType>>;
  uoms: UomDto[];
  isEdit?: boolean;
}) => (
  <div className="space-y-4">
    <div className="grid grid-cols-2 gap-4">
      <Input label="Mã đơn vị" disabled={isEdit} required error={form.formState.errors.code?.message} {...form.register('code')} />
      <Input label="Tên đơn vị" required error={form.formState.errors.name?.message} {...form.register('name')} />
    </div>
    <div className="grid grid-cols-2 gap-4">
      <Select
        label="Đơn vị gốc"
        options={[{ value: '', label: 'Không chọn' }, ...uoms.map((item) => ({ value: item.id, label: `${item.code} - ${item.name}` }))]}
        error={form.formState.errors.baseUomId?.message}
        {...form.register('baseUomId')}
      />
      <Input label="Hệ số quy đổi" type="number" step="0.000001" error={form.formState.errors.conversionFactor?.message} {...form.register('conversionFactor')} />
    </div>
    <label className="flex items-center gap-2 text-sm text-slate-700">
      <input type="checkbox" className="h-4 w-4" {...form.register('isActive')} />
      Đang hoạt động
    </label>
  </div>
);

const UnitOfMeasureList = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<UomDto | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const query = useQuery({ queryKey: ['uoms'], queryFn: () => uomsApi.list(false) });
  const filtered = (query.data || []).filter((item) => {
    const keyword = search.toLowerCase();
    return item.code.toLowerCase().includes(keyword) || item.name.toLowerCase().includes(keyword);
  });

  const createForm = useForm<FormType>({ resolver: zodResolver(schema) as never, defaultValues });
  const editForm = useForm<FormType>({ resolver: zodResolver(schema) as never, defaultValues });

  const createMutation = useMutation({
    mutationFn: (data: FormType) => uomsApi.create({
      Code: data.code,
      Name: data.name,
      BaseUomId: data.baseUomId,
      ConversionFactor: Number(data.conversionFactor),
    }),
    onSuccess: () => {
      toast.success('Đã tạo đơn vị tính thành công.');
      setIsCreateOpen(false);
      createForm.reset(defaultValues);
      queryClient.invalidateQueries({ queryKey: ['uoms'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Tạo đơn vị tính thất bại.'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormType }) => uomsApi.update(id, {
      Name: data.name,
      BaseUomId: data.baseUomId,
      ConversionFactor: Number(data.conversionFactor),
      IsActive: data.isActive,
    }),
    onSuccess: () => {
      toast.success('Đã cập nhật đơn vị tính thành công.');
      setIsEditOpen(false);
      queryClient.invalidateQueries({ queryKey: ['uoms'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Cập nhật đơn vị tính thất bại.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => uomsApi.delete(id),
    onSuccess: () => {
      toast.success('Đã xóa đơn vị tính.');
      queryClient.invalidateQueries({ queryKey: ['uoms'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Xóa đơn vị tính thất bại.'),
  });

  const openEdit = (uom: UomDto) => {
    setSelected(uom);
    editForm.reset({
      code: uom.code,
      name: uom.name,
      baseUomId: uom.baseUomId,
      conversionFactor: uom.conversionFactor || 1,
      isActive: uom.isActive,
    });
    setIsEditOpen(true);
  };

  const columns: ColumnDef<UomDto>[] = [
    { accessorKey: 'code', header: 'Mã', cell: (i) => <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded font-semibold text-slate-600">{i.getValue() as string}</span> },
    { accessorKey: 'name', header: 'Tên đơn vị', cell: (i) => <span className="font-medium text-slate-800">{i.getValue() as string}</span> },
    {
      id: 'conversion',
      header: 'Quy đổi',
      cell: (i) => {
        const item = i.row.original;
        return item.baseUomCode ? (
          <span className="text-sm font-semibold text-blue-700">1 {item.code} = {item.conversionFactor} {item.baseUomCode}</span>
        ) : (
          <span className="text-slate-400 text-sm italic">Đơn vị gốc</span>
        );
      },
    },
    { accessorKey: 'productCount', header: 'Sản phẩm' },
    { accessorKey: 'isActive', header: 'Trạng thái', cell: (i) => <StatusBadge status={(i.getValue() as boolean) ? 'Active' : 'Inactive'} /> },
    {
      id: 'actions',
      header: 'Thao tác',
      cell: (i) => (
        <div className="flex gap-1">
          <button onClick={() => openEdit(i.row.original)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={15} /></button>
          <button onClick={() => deleteMutation.mutate(i.row.original.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Đơn vị tính (UOM)"
        description="Dữ liệu đơn vị tính lấy trực tiếp từ backend WMS."
        actions={<Button leftIcon={<Plus size={16} />} onClick={() => { createForm.reset(defaultValues); setIsCreateOpen(true); }}>Thêm đơn vị</Button>}
      />
      <div className="card p-4 mb-6">
        <Input placeholder="Tìm mã, tên đơn vị..." leftIcon={<Search size={18} />} value={search} onChange={(event) => setSearch(event.target.value)} className="max-w-sm" />
      </div>
      <DataTable columns={columns} data={filtered} isLoading={query.isLoading} onRefresh={() => queryClient.invalidateQueries({ queryKey: ['uoms'] })} />

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Thêm đơn vị tính" size="md" footer={<><Button variant="secondary" onClick={() => setIsCreateOpen(false)}>Hủy</Button><Button onClick={createForm.handleSubmit((data) => createMutation.mutate(data))} isLoading={createMutation.isPending}>Lưu</Button></>}>
        <FormFields form={createForm} uoms={query.data || []} />
      </Modal>

      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title={`Chỉnh sửa: ${selected?.name ?? ''}`} size="md" footer={<><Button variant="secondary" onClick={() => setIsEditOpen(false)}>Hủy</Button><Button onClick={editForm.handleSubmit((data) => selected && updateMutation.mutate({ id: selected.id, data }))} isLoading={updateMutation.isPending}>Lưu thay đổi</Button></>}>
        <FormFields form={editForm} uoms={(query.data || []).filter((item) => item.id !== selected?.id)} isEdit />
      </Modal>
    </div>
  );
};

export default UnitOfMeasureList;
