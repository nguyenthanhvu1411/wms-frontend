import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { Download } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Select';
import { reportsApi, type PeriodDataPoint } from '../../api/operations.api';
import { formatCurrency } from '../../utils/formatters';

const getDateRange = (range: string) => {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - (range === '30days' ? 30 : range === 'today' ? 0 : 7));
  return { dateFrom: from.toISOString(), dateTo: to.toISOString() };
};

const OutboundReport = () => {
  const [dateRange, setDateRange] = useState('7days');
  const range = getDateRange(dateRange);
  const query = useQuery({
    queryKey: ['report-outbound', dateRange],
    queryFn: () => reportsApi.inboundOutbound({ ...range, groupBy: 'day' }),
  });

  const columns: ColumnDef<PeriodDataPoint>[] = [
    { accessorKey: 'period', header: 'Kỳ báo cáo' },
    { accessorKey: 'totalQty', header: 'SL xuất', cell: (i) => <span className="font-bold text-emerald-600">{i.getValue() as number}</span> },
    { accessorKey: 'totalValue', header: 'Giá trị xuất', cell: (i) => formatCurrency(i.getValue() as number) },
    { accessorKey: 'transactionCount', header: 'Số giao dịch' },
  ];

  return (
    <div>
      <PageHeader title="Báo cáo xuất kho" description="Thống kê xuất kho theo thời gian từ backend WMS." actions={<Button variant="outline" leftIcon={<Download size={16} />}>Xuất Excel</Button>} />
      <div className="card p-4 mb-6">
        <div className="w-48">
          <Select value={dateRange} onChange={(event) => setDateRange(event.target.value)} options={[{ value: 'today', label: 'Hôm nay' }, { value: '7days', label: '7 ngày qua' }, { value: '30days', label: '30 ngày qua' }]} />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-6 mb-6">
        <div className="card p-5 border-l-4 border-emerald-500"><p className="text-sm font-semibold text-slate-500">Tổng SL xuất</p><h3 className="text-3xl font-bold text-slate-800 mt-1">{query.data?.totalOutboundQty ?? 0}</h3></div>
        <div className="card p-5 border-l-4 border-blue-500"><p className="text-sm font-semibold text-slate-500">Giá trị xuất</p><h3 className="text-xl font-bold text-slate-800 mt-2">{formatCurrency(query.data?.totalOutboundValue ?? 0)}</h3></div>
        <div className="card p-5 border-l-4 border-indigo-500"><p className="text-sm font-semibold text-slate-500">Số kỳ dữ liệu</p><h3 className="text-3xl font-bold text-slate-800 mt-1">{query.data?.outboundData.length ?? 0}</h3></div>
      </div>
      <DataTable columns={columns} data={query.data?.outboundData || []} isLoading={query.isLoading} />
    </div>
  );
};

export default OutboundReport;
