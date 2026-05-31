import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { type ColumnDef } from '@tanstack/react-table';
import { Eye, ImageIcon, Layers, Pencil, Plus, Search, Tag, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { DrawerPanel } from '../../components/ui/DrawerPanel';
import { categoriesApi, productsApi, type ProductDto, uomsApi } from '../../api/wms.api';

const toNumber = (message = 'Giá trị phải >= 0') =>
  z.preprocess((value) => (value === '' || value == null ? 0 : Number(value)), z.number().min(0, message));

const productSchema = z.object({
  sku: z.string().min(1, 'Mã SKU là bắt buộc'),
  barcode: z.string().optional(),
  productName: z.string().min(1, 'Tên sản phẩm là bắt buộc'),
  categoryId: z.preprocess((value) => (value === '' ? null : Number(value)), z.number().nullable()),
  baseUomId: z.preprocess((value) => Number(value), z.number().min(1, 'Đơn vị tính là bắt buộc')),
  minStockQty: toNumber(),
  maxStockQty: toNumber(),
  reorderPoint: toNumber(),
  weight: z.preprocess((value) => (value === '' ? null : Number(value)), z.number().nullable()),
  dimensions: z.string().optional(),
  isLotTracked: z.boolean(),
  isSerialTracked: z.boolean(),
  shelfLifeDays: z.preprocess((value) => (value === '' ? null : Number(value)), z.number().nullable()),
  imageUrl: z.string().optional(),
  isActive: z.boolean(),
});

type ProductForm = z.infer<typeof productSchema>;

const defaultValues: ProductForm = {
  sku: '',
  barcode: '',
  productName: '',
  categoryId: null,
  baseUomId: 0,
  minStockQty: 0,
  maxStockQty: 0,
  reorderPoint: 0,
  weight: null,
  dimensions: '',
  isLotTracked: false,
  isSerialTracked: false,
  shelfLifeDays: null,
  imageUrl: '',
  isActive: true,
};

const getImageSrc = (imageUrl?: string | null) => {
  if (!imageUrl) return null;
  if (/^(https?:|blob:|data:)/i.test(imageUrl)) return imageUrl;
  const baseUrl = (import.meta.env.VITE_API_URL || 'https://localhost:7248').replace(/\/$/, '');
  return `${baseUrl}/${imageUrl.replace(/^\//, '')}`;
};

const ProductImage = ({ imageUrl, name, size = 'sm' }: { imageUrl?: string | null; name: string; size?: 'sm' | 'lg' }) => {
  const [fallbackIndex, setFallbackIndex] = useState(0);
  const imageSrc = getImageSrc(imageUrl);
  const sizeClass = size === 'lg' ? 'h-24 w-24 rounded-xl' : 'h-12 w-12 rounded-lg';
  const normalizedPath = imageUrl && !/^(https?:|blob:|data:)/i.test(imageUrl) ? imageUrl.replace(/^\//, '') : null;
  const baseUrl = (import.meta.env.VITE_API_URL || 'https://localhost:7248').replace(/\/$/, '');
  const imageCandidates = [
    imageSrc,
    normalizedPath && `${baseUrl}/Uploads/${normalizedPath}`,
    normalizedPath?.startsWith('Uploads/') ? `${baseUrl}/${normalizedPath.replace(/^Uploads\//, '')}` : null,
  ].filter(Boolean) as string[];
  const currentImageSrc = imageCandidates[fallbackIndex] ?? null;

  useEffect(() => {
    setFallbackIndex(0);
  }, [imageUrl]);

  return (
    <div className={`flex shrink-0 items-center justify-center overflow-hidden border border-slate-200 bg-slate-50 ${sizeClass}`}>
      {currentImageSrc ? (
        <img
          src={currentImageSrc}
          alt={name}
          className="h-full w-full object-cover"
          onError={() => setFallbackIndex((index) => (index + 1 < imageCandidates.length ? index + 1 : index))}
        />
      ) : (
        <ImageIcon size={size === 'lg' ? 28 : 18} className="text-slate-400" />
      )}
    </div>
  );
};

const ProductFormFields = ({
  form,
  categories,
  uoms,
  isEdit,
  imagePreview,
  onImageChange,
}: {
  form: ReturnType<typeof useForm<ProductForm>>;
  categories: { value: number | string; label: string }[];
  uoms: { value: number | string; label: string }[];
  isEdit?: boolean;
  imagePreview?: string | null;
  onImageChange: (file: File | null) => void;
}) => (
  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
    <Input label="Mã SKU" required disabled={isEdit} error={form.formState.errors.sku?.message} {...form.register('sku')} />
    <Input label="Barcode" placeholder="8934..." error={form.formState.errors.barcode?.message} {...form.register('barcode')} />
    <Input label="Tên sản phẩm" required error={form.formState.errors.productName?.message} {...form.register('productName')} />
    <Select label="Danh mục" options={categories} placeholder="Chọn danh mục" error={form.formState.errors.categoryId?.message} {...form.register('categoryId')} />
    <Select label="Đơn vị tính" required options={uoms} placeholder="Chọn đơn vị tính" error={form.formState.errors.baseUomId?.message} {...form.register('baseUomId')} />
    <Input label="Tồn tối thiểu" type="number" error={form.formState.errors.minStockQty?.message} {...form.register('minStockQty')} />
    <Input label="Tồn tối đa" type="number" error={form.formState.errors.maxStockQty?.message} {...form.register('maxStockQty')} />
    <Input label="Điểm đặt hàng lại" type="number" error={form.formState.errors.reorderPoint?.message} {...form.register('reorderPoint')} />
    <Input label="Khối lượng (kg)" type="number" step="0.01" error={form.formState.errors.weight?.message} {...form.register('weight')} />
    <Input label="Hạn dùng (ngày)" type="number" error={form.formState.errors.shelfLifeDays?.message} {...form.register('shelfLifeDays')} />
    <Input label="Kích thước" placeholder="VD: 10x20x30" {...form.register('dimensions')} />

    <div className="md:col-span-2">
      <label className="label">Ảnh sản phẩm</label>
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center">
        <ProductImage imageUrl={imagePreview} name="Ảnh sản phẩm" size="lg" />
        <div className="flex-1">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <Upload size={16} />
            Chọn file ảnh
            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/gif"
              className="hidden"
              onChange={(event) => onImageChange(event.target.files?.[0] ?? null)}
            />
          </label>
          <p className="mt-2 text-xs text-slate-500">Hỗ trợ JPG, PNG, GIF. Backend giới hạn tối đa 2MB.</p>
        </div>
      </div>
    </div>

    <label className="flex items-center gap-2 text-sm text-slate-700">
      <input type="checkbox" className="h-4 w-4" {...form.register('isLotTracked')} />
      Theo dõi lô hàng
    </label>
    <label className="flex items-center gap-2 text-sm text-slate-700">
      <input type="checkbox" className="h-4 w-4" {...form.register('isSerialTracked')} />
      Theo dõi serial
    </label>
    <label className="flex items-center gap-2 text-sm text-slate-700">
      <input type="checkbox" className="h-4 w-4" {...form.register('isActive')} />
      Đang hoạt động
    </label>
  </div>
);

const ProductList = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [selected, setSelected] = useState<ProductDto | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [createImageFile, setCreateImageFile] = useState<File | null>(null);
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [createPreviewUrl, setCreatePreviewUrl] = useState<string | null>(null);
  const [editPreviewUrl, setEditPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!createImageFile) {
      setCreatePreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(createImageFile);
    setCreatePreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [createImageFile]);

  useEffect(() => {
    if (!editImageFile) {
      setEditPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(editImageFile);
    setEditPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [editImageFile]);

  const productsQuery = useQuery({
    queryKey: ['products', pageIndex, pageSize, searchTerm],
    queryFn: () => productsApi.list({ page: pageIndex + 1, pageSize, search: searchTerm || undefined }),
  });

  const categoriesQuery = useQuery({
    queryKey: ['categories-options'],
    queryFn: () => categoriesApi.list({ page: 1, pageSize: 100, isActive: true }),
  });

  const uomsQuery = useQuery({ queryKey: ['uoms-options'], queryFn: () => uomsApi.list(true) });

  const categoryOptions = [
    { value: '', label: 'Không chọn' },
    ...(categoriesQuery.data?.items.map((item) => ({ value: item.id, label: `${item.code} - ${item.name}` })) ?? []),
  ];
  const uomOptions = uomsQuery.data?.map((item) => ({ value: item.id, label: `${item.code} - ${item.name}` })) ?? [];

  const createForm = useForm<ProductForm>({ resolver: zodResolver(productSchema) as never, defaultValues });
  const editForm = useForm<ProductForm>({ resolver: zodResolver(productSchema) as never, defaultValues });

  const buildCreatePayload = (data: ProductForm) => ({
    sku: data.sku,
    barcode: data.barcode || null,
    productName: data.productName,
    categoryId: data.categoryId,
    baseUomId: data.baseUomId,
    minStockQty: data.minStockQty,
    maxStockQty: data.maxStockQty,
    reorderPoint: data.reorderPoint,
    weight: data.weight,
    dimensions: data.dimensions || null,
    isLotTracked: data.isLotTracked,
    isSerialTracked: data.isSerialTracked,
    shelfLifeDays: data.shelfLifeDays,
    imageUrl: null,
  });

  const buildUpdatePayload = (data: ProductForm) => ({
    barcode: data.barcode || null,
    productName: data.productName,
    categoryId: data.categoryId,
    baseUomId: data.baseUomId,
    minStockQty: data.minStockQty,
    maxStockQty: data.maxStockQty,
    reorderPoint: data.reorderPoint,
    weight: data.weight,
    dimensions: data.dimensions || null,
    isLotTracked: data.isLotTracked,
    isSerialTracked: data.isSerialTracked,
    shelfLifeDays: data.shelfLifeDays,
    imageUrl: data.imageUrl || null,
    isActive: data.isActive,
  });

  const createMutation = useMutation({
    mutationFn: async (data: ProductForm) => {
      const product = await productsApi.create(buildCreatePayload(data));
      if (createImageFile) await productsApi.uploadImage(product.id, createImageFile);
      return product;
    },
    onSuccess: () => {
      toast.success('Đã tạo sản phẩm thành công.');
      setIsCreateOpen(false);
      setCreateImageFile(null);
      createForm.reset(defaultValues);
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Tạo sản phẩm thất bại.'),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: ProductForm }) => {
      const product = await productsApi.update(id, buildUpdatePayload(data));
      if (editImageFile) await productsApi.uploadImage(id, editImageFile);
      return product;
    },
    onSuccess: () => {
      toast.success('Đã cập nhật sản phẩm thành công.');
      setIsEditOpen(false);
      setEditImageFile(null);
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Cập nhật sản phẩm thất bại.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => productsApi.delete(id),
    onSuccess: () => {
      toast.success('Đã xóa sản phẩm.');
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Xóa sản phẩm thất bại.'),
  });

  const openEdit = (product: ProductDto) => {
    setSelected(product);
    setEditImageFile(null);
    editForm.reset({
      sku: product.sku,
      barcode: product.barcode ?? '',
      productName: product.productName,
      categoryId: product.categoryId,
      baseUomId: product.baseUomId,
      minStockQty: product.minStockQty,
      maxStockQty: product.maxStockQty,
      reorderPoint: product.reorderPoint,
      weight: product.weight,
      dimensions: product.dimensions ?? '',
      isLotTracked: product.isLotTracked,
      isSerialTracked: product.isSerialTracked,
      shelfLifeDays: product.shelfLifeDays,
      imageUrl: product.imageUrl ?? '',
      isActive: product.isActive,
    });
    setIsEditOpen(true);
  };

  const columns: ColumnDef<ProductDto>[] = [
    {
      accessorKey: 'imageUrl',
      header: 'Ảnh',
      cell: (i) => <ProductImage imageUrl={i.getValue() as string | null} name={i.row.original.productName} />,
    },
    { accessorKey: 'sku', header: 'SKU', cell: (i) => <span className="font-mono text-xs font-semibold text-slate-700">{i.getValue() as string}</span> },
    { accessorKey: 'productName', header: 'Tên sản phẩm', cell: (i) => <button className="font-medium text-slate-800 hover:text-blue-600" onClick={() => { setSelected(i.row.original); setIsDetailOpen(true); }}>{i.getValue() as string}</button> },
    { accessorKey: 'categoryName', header: 'Danh mục', cell: (i) => i.getValue() || '—' },
    { accessorKey: 'baseUomCode', header: 'ĐVT' },
    { accessorKey: 'minStockQty', header: 'Min stock' },
    { accessorKey: 'reorderPoint', header: 'Reorder' },
    { accessorKey: 'isActive', header: 'Trạng thái', cell: (i) => <StatusBadge status={(i.getValue() as boolean) ? 'Active' : 'Inactive'} /> },
    { id: 'actions', header: 'Thao tác', cell: (i) => (
      <div className="flex gap-1">
        <button onClick={() => { setSelected(i.row.original); setIsDetailOpen(true); }} className="p-1.5 text-slate-500 hover:bg-slate-100 rounded" title="Chi tiết"><Eye size={15} /></button>
        <button onClick={() => openEdit(i.row.original)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Sửa"><Pencil size={15} /></button>
        <button onClick={() => deleteMutation.mutate(i.row.original.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded" title="Xóa"><Trash2 size={15} /></button>
      </div>
    ) },
  ];

  return (
    <div>
      <PageHeader
        title="Danh mục sản phẩm"
        description="Quản lý toàn bộ SKU, ảnh sản phẩm, tracking và tồn tối thiểu từ backend WMS."
        actions={<Button leftIcon={<Plus size={16} />} onClick={() => { setCreateImageFile(null); createForm.reset(defaultValues); setIsCreateOpen(true); }}>Thêm sản phẩm</Button>}
      />
      <div className="card p-4 mb-6">
        <Input placeholder="Tìm theo SKU, tên sản phẩm..." leftIcon={<Search size={18} />} value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setPageIndex(0); }} className="max-w-sm" />
      </div>
      <DataTable
        columns={columns}
        data={productsQuery.data?.items || []}
        isLoading={productsQuery.isLoading}
        pageCount={productsQuery.data?.totalPages || 0}
        pageIndex={pageIndex}
        pageSize={pageSize}
        onPaginationChange={(pi, ps) => { setPageIndex(pi); setPageSize(ps); }}
        onRefresh={() => queryClient.invalidateQueries({ queryKey: ['products'] })}
        exportModuleName="products"
        exportColumns={[
          { key: 'sku', label: 'SKU' },
          { key: 'imageUrl', label: 'Ảnh' },
          { key: 'barcode', label: 'Barcode' },
          { key: 'productName', label: 'Tên sản phẩm' },
          { key: 'categoryName', label: 'Danh mục' },
          { key: 'baseUomCode', label: 'Đơn vị tính' },
          { key: 'minStockQty', label: 'Tồn tối thiểu' },
        ]}
      />

      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Thêm sản phẩm mới"
        size="xl"
        footer={<><Button variant="secondary" onClick={() => setIsCreateOpen(false)}>Hủy</Button><Button onClick={createForm.handleSubmit((data) => createMutation.mutate(data))} isLoading={createMutation.isPending}>Tạo sản phẩm</Button></>}
      >
        <ProductFormFields form={createForm} categories={categoryOptions} uoms={uomOptions} imagePreview={createPreviewUrl} onImageChange={setCreateImageFile} />
      </Modal>

      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title={`Chỉnh sửa: ${selected?.productName ?? ''}`}
        size="xl"
        footer={<><Button variant="secondary" onClick={() => setIsEditOpen(false)}>Hủy</Button><Button onClick={editForm.handleSubmit((data) => selected && updateMutation.mutate({ id: selected.id, data }))} isLoading={updateMutation.isPending}>Lưu thay đổi</Button></>}
      >
        <ProductFormFields form={editForm} categories={categoryOptions} uoms={uomOptions} isEdit imagePreview={editPreviewUrl ?? getImageSrc(selected?.imageUrl)} onImageChange={setEditImageFile} />
      </Modal>

      <DrawerPanel isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title={selected?.productName || ''} subtitle={selected?.sku} width="md"
        footer={<><Button variant="secondary" onClick={() => setIsDetailOpen(false)}>Đóng</Button>{selected && <Button onClick={() => { setIsDetailOpen(false); openEdit(selected); }}><Pencil size={16} />Chỉnh sửa</Button>}</>}>
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
              <ProductImage imageUrl={selected.imageUrl} name={selected.productName} size="lg" />
              <div>
                <p className="detail-label">Ảnh sản phẩm</p>
                <p className="detail-value">{selected.imageUrl ? 'Đã có ảnh' : 'Chưa có ảnh'}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 p-4 bg-blue-50 rounded-xl">
              {[{ label: 'Danh mục', value: selected.categoryName || '—' }, { label: 'Đơn vị', value: selected.baseUomCode }, { label: 'Khối lượng', value: selected.weight ? `${selected.weight} kg` : '—' }].map((item) => (
                <div key={item.label} className="bg-white px-3 py-2 rounded-lg border border-blue-100">
                  <p className="detail-label">{item.label}</p>
                  <p className="detail-value">{item.value}</p>
                </div>
              ))}
              <div className="bg-white px-3 py-2 rounded-lg border border-blue-100">
                <p className="detail-label">Trạng thái</p>
                <StatusBadge status={selected.isActive ? 'Active' : 'Inactive'} className="mt-1" />
              </div>
            </div>
            <div className="detail-section">
              <h4 className="font-semibold text-slate-700 mb-3 flex items-center gap-2"><Tag size={16} /> Tồn kho cấu hình</h4>
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-slate-50 rounded-lg"><p className="detail-label">Min</p><p className="text-lg font-bold text-amber-600">{selected.minStockQty}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="detail-label">Max</p><p className="text-lg font-bold text-blue-700">{selected.maxStockQty}</p></div>
                <div className="p-3 bg-slate-50 rounded-lg"><p className="detail-label">Reorder</p><p className="text-lg font-bold text-emerald-700">{selected.reorderPoint}</p></div>
              </div>
            </div>
            <div className="detail-section">
              <h4 className="font-semibold text-slate-700 mb-3 flex items-center gap-2"><Layers size={16} /> Thông tin mã hóa</h4>
              <p className="font-mono text-base text-slate-700 bg-slate-100 px-3 py-1.5 rounded mt-1 inline-block">{selected.barcode || '—'}</p>
            </div>
          </div>
        )}
      </DrawerPanel>
    </div>
  );
};

export default ProductList;
