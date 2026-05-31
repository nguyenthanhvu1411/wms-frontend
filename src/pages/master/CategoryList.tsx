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
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { categoriesApi, type CategoryDto } from '../../api/wms.api';

const schema = z.object({
  code: z.string().min(1, 'Mã danh mục là bắt buộc'),
  name: z.string().min(1, 'Tên danh mục là bắt buộc'),
  parentCategoryId: z.preprocess((value) => (value === '' ? null : Number(value)), z.number().nullable()),
  sortOrder: z.preprocess((value) => (value === '' ? 0 : Number(value)), z.number().min(0)),
  isActive: z.boolean(),
});

type FormType = z.infer<typeof schema>;

const defaultValues: FormType = { code: '', name: '', parentCategoryId: null, sortOrder: 0, isActive: true };

const FormFields = ({ form, categories, isEdit }: { form: ReturnType<typeof useForm<FormType>>; categories: CategoryDto[]; isEdit?: boolean }) => (
  <div className="grid grid-cols-1 gap-4">
    <div className="grid grid-cols-2 gap-4">
      <Input label="Mã danh mục" required disabled={isEdit} error={form.formState.errors.code?.message} {...form.register('code')} />
      <Input label="Tên danh mục" required error={form.formState.errors.name?.message} {...form.register('name')} />
    </div>
    <Select
      label="Danh mục cha"
      options={[{ value: '', label: 'Không có' }, ...categories.map((item) => ({ value: item.id, label: `${item.code} - ${item.name}` }))]}
      error={form.formState.errors.parentCategoryId?.message}
      {...form.register('parentCategoryId')}
    />
    <Input label="Thứ tự sắp xếp" type="number" error={form.formState.errors.sortOrder?.message} {...form.register('sortOrder')} />
    <label className="flex items-center gap-2 text-sm text-slate-700">
      <input type="checkbox" className="h-4 w-4" {...form.register('isActive')} />
      Đang hoạt động
    </label>
  </div>
);

const CategoryList = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [selected, setSelected] = useState<CategoryDto | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const query = useQuery({
    queryKey: ['categories', pageIndex, pageSize, search],
    queryFn: () => categoriesApi.list({ page: pageIndex + 1, pageSize, search: search || undefined }),
  });
  const allCategoriesQuery = useQuery({
    queryKey: ['categories-options'],
    queryFn: () => categoriesApi.list({ page: 1, pageSize: 100, isActive: true }),
  });

  const createForm = useForm<FormType>({ resolver: zodResolver(schema) as never, defaultValues });
  const editForm = useForm<FormType>({ resolver: zodResolver(schema) as never, defaultValues });

  const createMutation = useMutation({
    mutationFn: (data: FormType) => categoriesApi.create({
      code: data.code,
      name: data.name,
      parentCategoryId: data.parentCategoryId,
      sortOrder: data.sortOrder,
    }),
    onSuccess: () => {
      toast.success('Đã tạo danh mục thành công.');
      setIsCreateOpen(false);
      createForm.reset(defaultValues);
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Tạo danh mục thất bại.'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormType }) => categoriesApi.update(id, {
      name: data.name,
      parentCategoryId: data.parentCategoryId,
      sortOrder: data.sortOrder,
      isActive: data.isActive,
    }),
    onSuccess: () => {
      toast.success('Đã cập nhật danh mục thành công.');
      setIsEditOpen(false);
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Cập nhật danh mục thất bại.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => categoriesApi.delete(id),
    onSuccess: () => {
      toast.success('Đã xóa danh mục.');
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Xóa danh mục thất bại.'),
  });

  const openEdit = (category: CategoryDto) => {
    setSelected(category);
    editForm.reset({
      code: category.code,
      name: category.name,
      parentCategoryId: category.parentCategoryId,
      sortOrder: category.sortOrder,
      isActive: category.isActive,
    });
    setIsEditOpen(true);
  };

  const columns: ColumnDef<CategoryDto>[] = [
    { accessorKey: 'code', header: 'Mã DM', cell: (i) => <span className="font-mono text-xs font-semibold text-slate-700">{i.getValue() as string}</span> },
    { accessorKey: 'name', header: 'Tên danh mục', cell: (i) => <span className="font-medium text-slate-800">{i.getValue() as string}</span> },
    { accessorKey: 'parentName', header: 'Danh mục cha', cell: (i) => i.getValue() || '—' },
    { accessorKey: 'sortOrder', header: 'Thứ tự' },
    { accessorKey: 'productCount', header: 'Số SP', cell: (i) => <span className="font-semibold text-blue-600">{i.getValue() as number}</span> },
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
        title="Danh mục sản phẩm"
        description="Dữ liệu danh mục lấy trực tiếp từ backend WMS."
        actions={<Button leftIcon={<Plus size={16} />} onClick={() => { createForm.reset(defaultValues); setIsCreateOpen(true); }}>Thêm danh mục</Button>}
      />
      <div className="card p-4 mb-6">
        <Input placeholder="Tìm theo mã, tên danh mục..." leftIcon={<Search size={18} />} value={search} onChange={(e) => { setSearch(e.target.value); setPageIndex(0); }} className="max-w-sm" />
      </div>
      <DataTable columns={columns} data={query.data?.items || []} isLoading={query.isLoading} pageCount={query.data?.totalPages || 0} pageIndex={pageIndex} pageSize={pageSize} onPaginationChange={(pi, ps) => { setPageIndex(pi); setPageSize(ps); }} onRefresh={() => queryClient.invalidateQueries({ queryKey: ['categories'] })} />

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Thêm danh mục mới" size="md" footer={<><Button variant="secondary" onClick={() => setIsCreateOpen(false)}>Hủy</Button><Button onClick={createForm.handleSubmit((data) => createMutation.mutate(data))} isLoading={createMutation.isPending}>Lưu</Button></>}>
        <FormFields form={createForm} categories={allCategoriesQuery.data?.items || []} />
      </Modal>

      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title={`Chỉnh sửa: ${selected?.name ?? ''}`} size="md" footer={<><Button variant="secondary" onClick={() => setIsEditOpen(false)}>Hủy</Button><Button onClick={editForm.handleSubmit((data) => selected && updateMutation.mutate({ id: selected.id, data }))} isLoading={updateMutation.isPending}>Lưu thay đổi</Button></>}>
        <FormFields form={editForm} categories={(allCategoriesQuery.data?.items || []).filter((item) => item.id !== selected?.id)} isEdit />
      </Modal>
    </div>
  );
};

export default CategoryList;
