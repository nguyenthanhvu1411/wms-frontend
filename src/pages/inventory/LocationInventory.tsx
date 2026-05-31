import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { Search } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Input } from '../../components/ui/Input';
import { inventoryRealApi, type StockBalanceDto } from '../../api/wms.api';

const LocationInventory = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);

  const query = useQuery({
    queryKey: ['locationInventory', pageIndex, pageSize, search],
    queryFn: () => inventoryRealApi.stock({ page: pageIndex + 1, pageSize, search: search || undefined }),
  });

  const columns: ColumnDef<StockBalanceDto>[] = [
    { accessorKey: 'locationCode', header: 'Vị trí', cell: (i) => <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded">{i.getValue() as string}</span> },
    { accessorKey: 'warehouseName', header: 'Kho' },
    { accessorKey: 'productSKU', header: 'SKU', cell: (i) => <span className="font-mono text-xs text-slate-500">{i.getValue() as string}</span> },
    { accessorKey: 'productName', header: 'Sản phẩm', cell: (i) => <span className="font-semibold text-slate-700">{i.getValue() as string}</span> },
    { accessorKey: 'lotNumber', header: 'Lô', cell: (i) => i.getValue() || '—' },
    { accessorKey: 'qtyOnHand', header: 'Tồn thực tế', cell: (i) => <span className="text-lg font-bold text-emerald-600">{i.getValue() as number}</span> },
    { accessorKey: 'qtyAvailable', header: 'Khả dụng' },
    { accessorKey: 'lastTransactionDate', header: 'Giao dịch cuối', cell: (i) => i.getValue() ? new Date(i.getValue() as string).toLocaleDateString('vi-VN') : '—' },
  ];

  return (
    <div>
      <PageHeader title="Tồn kho theo vị trí" description="Dữ liệu tồn kho theo location lấy trực tiếp từ backend WMS." />
      <div className="card p-4 mb-6">
        <Input placeholder="Tìm SKU, sản phẩm, vị trí..." leftIcon={<Search size={18} />} value={search} onChange={(event) => { setSearch(event.target.value); setPageIndex(0); }} className="max-w-sm" />
      </div>
      <DataTable columns={columns} data={query.data?.items || []} isLoading={query.isLoading} pageCount={query.data?.totalPages || 0} pageIndex={pageIndex} pageSize={pageSize} onPaginationChange={(pi, ps) => { setPageIndex(pi); setPageSize(ps); }} onRefresh={() => queryClient.invalidateQueries({ queryKey: ['locationInventory'] })} />
    </div>
  );
};

export default LocationInventory;
