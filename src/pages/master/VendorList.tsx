import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { type ColumnDef } from '@tanstack/react-table';
import { Mail, Pencil, Phone, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { Textarea } from '../../components/ui/Textarea';
import { suppliersApi, type SupplierDto } from '../../api/wms.api';

const schema = z.object({
  code: z.string().min(1, 'Mã nhà cung cấp là bắt buộc'),
  name: z.string().min(1, 'Tên nhà cung cấp là bắt buộc'),
  contactPerson: z.string().optional(),
  email: z.string().email('Email không hợp lệ').optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
  taxCode: z.string().optional(),
  paymentTermDays: z.preprocess((value) => (value === '' ? 30 : Number(value)), z.number().min(0)),
  leadTimeDays: z.preprocess((value) => (value === '' ? 1 : Number(value)), z.number().min(0)),
  isActive: z.boolean(),
});

type FormType = z.infer<typeof schema>;

const defaultValues: FormType = {
  code: '',
  name: '',
  contactPerson: '',
  email: '',
  phone: '',
  address: '',
  taxCode: '',
  paymentTermDays: 30,
  leadTimeDays: 1,
  isActive: true,
};

const FormFields = ({ form, isEdit }: { form: ReturnType<typeof useForm<FormType>>; isEdit?: boolean }) => (
  <div className="grid grid-cols-1 gap-4">
    <div className="grid grid-cols-2 gap-4">
      <Input label="Mã nhà cung cấp" required disabled={isEdit} error={form.formState.errors.code?.message} {...form.register('code')} />
      <Input label="Tên nhà cung cấp" required error={form.formState.errors.name?.message} {...form.register('name')} />
    </div>
    <div className="grid grid-cols-2 gap-4">
      <Input label="Người liên hệ" {...form.register('contactPerson')} />
      <Input label="Mã số thuế" {...form.register('taxCode')} />
    </div>
    <div className="grid grid-cols-2 gap-4">
      <Input label="Email" type="email" error={form.formState.errors.email?.message} {...form.register('email')} />
      <Input label="Số điện thoại" {...form.register('phone')} />
    </div>
    <div className="grid grid-cols-2 gap-4">
      <Input label="Ngày công nợ" type="number" error={form.formState.errors.paymentTermDays?.message} {...form.register('paymentTermDays')} />
      <Input label="Lead time (ngày)" type="number" error={form.formState.errors.leadTimeDays?.message} {...form.register('leadTimeDays')} />
    </div>
    <Textarea label="Địa chỉ" rows={2} {...form.register('address')} />
    <label className="flex items-center gap-2 text-sm text-slate-700">
      <input type="checkbox" className="h-4 w-4" {...form.register('isActive')} />
      Đang hợp tác
    </label>
  </div>
);

const VendorList = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [selected, setSelected] = useState<SupplierDto | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const query = useQuery({
    queryKey: ['suppliers', pageIndex, pageSize, search],
    queryFn: () => suppliersApi.list({ page: pageIndex + 1, pageSize, search: search || undefined }),
  });

  const createForm = useForm<FormType>({ resolver: zodResolver(schema) as never, defaultValues });
  const editForm = useForm<FormType>({ resolver: zodResolver(schema) as never, defaultValues });

  const createMutation = useMutation({
    mutationFn: (data: FormType) => suppliersApi.create({
      code: data.code,
      name: data.name,
      contactPerson: data.contactPerson || null,
      email: data.email || null,
      phone: data.phone || null,
      address: data.address || null,
      taxCode: data.taxCode || null,
      paymentTermDays: data.paymentTermDays,
      leadTimeDays: data.leadTimeDays,
    }),
    onSuccess: () => {
      toast.success('Đã tạo nhà cung cấp thành công.');
      setIsCreateOpen(false);
      createForm.reset(defaultValues);
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Tạo nhà cung cấp thất bại.'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormType }) => suppliersApi.update(id, {
      name: data.name,
      contactPerson: data.contactPerson || null,
      email: data.email || null,
      phone: data.phone || null,
      address: data.address || null,
      taxCode: data.taxCode || null,
      paymentTermDays: data.paymentTermDays,
      leadTimeDays: data.leadTimeDays,
      isActive: data.isActive,
    }),
    onSuccess: () => {
      toast.success('Đã cập nhật nhà cung cấp thành công.');
      setIsEditOpen(false);
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Cập nhật nhà cung cấp thất bại.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => suppliersApi.delete(id),
    onSuccess: () => {
      toast.success('Đã xóa nhà cung cấp.');
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Xóa nhà cung cấp thất bại.'),
  });

  const openEdit = (supplier: SupplierDto) => {
    setSelected(supplier);
    editForm.reset({
      code: supplier.code,
      name: supplier.name,
      contactPerson: supplier.contactPerson ?? '',
      email: supplier.email ?? '',
      phone: supplier.phone ?? '',
      address: supplier.address ?? '',
      taxCode: supplier.taxCode ?? '',
      paymentTermDays: supplier.paymentTermDays,
      leadTimeDays: supplier.leadTimeDays,
      isActive: supplier.isActive,
    });
    setIsEditOpen(true);
  };

  const columns: ColumnDef<SupplierDto>[] = [
    { accessorKey: 'code', header: 'Mã NCC', cell: (i) => <span className="font-mono text-xs font-semibold text-slate-700">{i.getValue() as string}</span> },
    { accessorKey: 'name', header: 'Tên NCC', cell: (i) => <span className="font-bold text-slate-700">{i.getValue() as string}</span> },
    { id: 'contact', header: 'Liên hệ', cell: (i) => {
      const supplier = i.row.original;
      return (
        <div className="space-y-1 text-sm text-slate-600">
          {supplier.email && <div className="flex items-center gap-1.5"><Mail size={12} />{supplier.email}</div>}
          {supplier.phone && <div className="flex items-center gap-1.5"><Phone size={12} />{supplier.phone}</div>}
        </div>
      );
    } },
    { accessorKey: 'paymentTermDays', header: 'Công nợ' },
    { accessorKey: 'leadTimeDays', header: 'Lead time' },
    { accessorKey: 'rating', header: 'Rating', cell: (i) => i.getValue() ? `${i.getValue()} sao` : '—' },
    { accessorKey: 'isActive', header: 'Trạng thái', cell: (i) => <StatusBadge status={(i.getValue() as boolean) ? 'Active' : 'Inactive'} /> },
    { id: 'actions', header: 'Thao tác', cell: (i) => (
      <div className="flex gap-1">
        <button onClick={() => openEdit(i.row.original)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"><Pencil size={15} /></button>
        <button onClick={() => deleteMutation.mutate(i.row.original.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded"><Trash2 size={15} /></button>
      </div>
    ) },
  ];

  return (
    <div>
      <PageHeader
        title="Nhà cung cấp"
        description="Quản lý đối tác cung cấp hàng hóa từ backend WMS."
        actions={<Button leftIcon={<Plus size={16} />} onClick={() => { createForm.reset(defaultValues); setIsCreateOpen(true); }}>Thêm NCC</Button>}
      />
      <div className="card p-4 mb-6">
        <Input placeholder="Tìm mã, tên, mã số thuế..." leftIcon={<Search size={18} />} value={search} onChange={(e) => { setSearch(e.target.value); setPageIndex(0); }} className="max-w-sm" />
      </div>
      <DataTable columns={columns} data={query.data?.items || []} isLoading={query.isLoading} pageCount={query.data?.totalPages || 0} pageIndex={pageIndex} pageSize={pageSize} onPaginationChange={(pi, ps) => { setPageIndex(pi); setPageSize(ps); }} onRefresh={() => queryClient.invalidateQueries({ queryKey: ['suppliers'] })} />

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Thêm nhà cung cấp" size="lg" footer={<><Button variant="secondary" onClick={() => setIsCreateOpen(false)}>Hủy</Button><Button onClick={createForm.handleSubmit((data) => createMutation.mutate(data))} isLoading={createMutation.isPending}>Lưu</Button></>}>
        <FormFields form={createForm} />
      </Modal>
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title={`Chỉnh sửa: ${selected?.name ?? ''}`} size="lg" footer={<><Button variant="secondary" onClick={() => setIsEditOpen(false)}>Hủy</Button><Button onClick={editForm.handleSubmit((data) => selected && updateMutation.mutate({ id: selected.id, data }))} isLoading={updateMutation.isPending}>Lưu thay đổi</Button></>}>
        <FormFields form={editForm} isEdit />
      </Modal>
    </div>
  );
};

export default VendorList;
