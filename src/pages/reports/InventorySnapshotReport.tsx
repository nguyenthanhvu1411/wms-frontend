import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { Download, Search } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { reportsApi, type StockByWarehouseDto } from '../../api/operations.api';
import { formatCurrency } from '../../utils/formatters';

const InventorySnapshotReport = () => {
  const [search, setSearch] = useState('');
  const query = useQuery({ queryKey: ['report-stock-by-warehouse'], queryFn: reportsApi.stockByWarehouse });
  const data = (query.data || []).filter((item) => {
    const keyword = search.toLowerCase();
    return item.warehouseCode.toLowerCase().includes(keyword) || item.warehouseName.toLowerCase().includes(keyword);
  });

  const totals = data.reduce((acc, item) => ({
    skuCount: acc.skuCount + item.skuCount,
    qty: acc.qty + item.totalQtyOnHand,
    value: acc.value + item.totalValue,
    low: acc.low + item.lowStockCount,
  }), { skuCount: 0, qty: 0, value: 0, low: 0 });

  const columns: ColumnDef<StockByWarehouseDto>[] = [
    { accessorKey: 'warehouseCode', header: 'Mã kho', cell: (i) => <span className="font-mono font-bold text-blue-700">{i.getValue() as string}</span> },
    { accessorKey: 'warehouseName', header: 'Tên kho' },
    { accessorKey: 'skuCount', header: 'Số SKU' },
    { accessorKey: 'totalQtyOnHand', header: 'Tổng tồn' },
    { accessorKey: 'totalValue', header: 'Giá trị tồn', cell: (i) => formatCurrency(i.getValue() as number) },
    { accessorKey: 'lowStockCount', header: 'Tồn thấp' },
    { accessorKey: 'expiringSoonCount', header: 'Cận date' },
  ];

  return (
    <div>
      <PageHeader title="Báo cáo tồn kho tức thời" description="Tổng hợp tồn kho theo kho từ backend WMS." actions={<Button variant="outline" leftIcon={<Download size={16} />}>Xuất Excel</Button>} />
      <div className="card p-4 mb-6">
        <Input placeholder="Tìm mã kho, tên kho..." leftIcon={<Search size={18} />} value={search} onChange={(event) => setSearch(event.target.value)} className="max-w-sm" />
      </div>
      <div className="grid grid-cols-4 gap-6 mb-6">
        <div className="card p-5 border-l-4 border-indigo-500"><p className="text-sm font-semibold text-slate-500">Tổng SKU</p><h3 className="text-3xl font-bold text-slate-800 mt-1">{totals.skuCount}</h3></div>
        <div className="card p-5 border-l-4 border-blue-500"><p className="text-sm font-semibold text-slate-500">Tổng tồn</p><h3 className="text-3xl font-bold text-slate-800 mt-1">{totals.qty}</h3></div>
        <div className="card p-5 border-l-4 border-amber-500"><p className="text-sm font-semibold text-slate-500">Tồn thấp</p><h3 className="text-3xl font-bold text-slate-800 mt-1">{totals.low}</h3></div>
        <div className="card p-5 border-l-4 border-emerald-500 bg-emerald-50"><p className="text-sm font-semibold text-emerald-700">Giá trị tồn</p><h3 className="text-xl font-bold text-emerald-800 mt-2">{formatCurrency(totals.value)}</h3></div>
      </div>
      <DataTable columns={columns} data={data} isLoading={query.isLoading} />
    </div>
  );
};

export default InventorySnapshotReport;
