import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { Search } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Input } from '../../components/ui/Input';
import { inventoryRealApi, type StockBalanceDto } from '../../api/wms.api';

const getLotStatus = (expiryDate?: string | null) => {
  if (!expiryDate) return 'Không theo dõi';
  const days = Math.ceil((new Date(expiryDate).getTime() - Date.now()) / 86400000);
  if (days < 0) return 'Hết hạn';
  if (days <= 30) return 'Cận date';
  return 'Bình thường';
};

const LotInventory = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);

  const query = useQuery({
    queryKey: ['lotInventory', pageIndex, pageSize, search],
    queryFn: () => inventoryRealApi.stock({ page: pageIndex + 1, pageSize, search: search || undefined }),
  });

  const data = (query.data?.items || []).filter((item) => item.lotNumber || item.expiryDate);

  const columns: ColumnDef<StockBalanceDto>[] = [
    { accessorKey: 'lotNumber', header: 'Số lô', cell: (i) => <span className="font-mono font-bold text-slate-700">{(i.getValue() as string | null) || '—'}</span> },
    { accessorKey: 'productSKU', header: 'SKU', cell: (i) => <span className="font-mono text-xs text-slate-500">{i.getValue() as string}</span> },
    { accessorKey: 'productName', header: 'Sản phẩm', cell: (i) => <span className="font-semibold text-slate-700">{i.getValue() as string}</span> },
    { accessorKey: 'warehouseName', header: 'Kho' },
    { accessorKey: 'locationCode', header: 'Vị trí' },
    { accessorKey: 'expiryDate', header: 'HSD', cell: (i) => i.getValue() ? new Date(i.getValue() as string).toLocaleDateString('vi-VN') : '—' },
    { accessorKey: 'qtyOnHand', header: 'Tồn', cell: (i) => <span className="text-base font-bold">{i.getValue() as number}</span> },
    { id: 'status', header: 'Đánh giá', cell: (i) => getLotStatus(i.row.original.expiryDate) },
  ];

  return (
    <div>
      <PageHeader title="Tồn kho theo lô" description="Dữ liệu lô và hạn sử dụng lấy trực tiếp từ backend WMS." />
      <div className="card p-4 mb-6">
        <Input placeholder="Tìm số lô, SKU, sản phẩm..." leftIcon={<Search size={18} />} value={search} onChange={(event) => { setSearch(event.target.value); setPageIndex(0); }} className="max-w-sm" />
      </div>
      <DataTable columns={columns} data={data} isLoading={query.isLoading} pageCount={query.data?.totalPages || 0} pageIndex={pageIndex} pageSize={pageSize} onPaginationChange={(pi, ps) => { setPageIndex(pi); setPageSize(ps); }} onRefresh={() => queryClient.invalidateQueries({ queryKey: ['lotInventory'] })} />
    </div>
  );
};

export default LotInventory;
