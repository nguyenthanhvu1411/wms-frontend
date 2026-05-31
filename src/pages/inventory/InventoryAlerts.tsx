import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, Clock, TrendingDown } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { inventoryRealApi } from '../../api/wms.api';

type Filter = 'All' | 'LowStock' | 'ExpirySoon';

const AlertIcon = ({ type }: { type: Filter }) => {
  if (type === 'LowStock') return <div className="p-2 bg-amber-100 text-amber-600 rounded-full"><TrendingDown size={20} /></div>;
  if (type === 'ExpirySoon') return <div className="p-2 bg-orange-100 text-orange-600 rounded-full"><Clock size={20} /></div>;
  return <div className="p-2 bg-red-100 text-red-600 rounded-full"><AlertTriangle size={20} /></div>;
};

const InventoryAlerts = () => {
  const [filter, setFilter] = useState<Filter>('All');

  const lowStockQuery = useQuery({ queryKey: ['inventoryAlerts', 'lowStock'], queryFn: () => inventoryRealApi.lowStock() });
  const expiryQuery = useQuery({ queryKey: ['inventoryAlerts', 'expirySoon'], queryFn: () => inventoryRealApi.expirySoon(30) });

  const alerts = [
    ...(filter === 'All' || filter === 'LowStock'
      ? (lowStockQuery.data || []).map((item) => ({
          id: `low-${item.productId}-${item.warehouseId}`,
          type: 'LowStock' as const,
          title: `Tồn kho thấp: ${item.productName}`,
          message: `${item.sku} tại ${item.warehouseName} còn ${item.totalOnHand}, thiếu ${item.shortage} so với mức tối thiểu ${item.minStockQty}.`,
        }))
      : []),
    ...(filter === 'All' || filter === 'ExpirySoon'
      ? (expiryQuery.data || []).map((item) => ({
          id: `exp-${item.productId}-${item.locationId}-${item.lotNumber || ''}`,
          type: 'ExpirySoon' as const,
          title: `Sắp hết hạn: ${item.productName}`,
          message: `${item.sku} tại ${item.locationCode}, lô ${item.lotNumber || '—'} còn ${item.daysUntilExpiry} ngày, số lượng ${item.qtyOnHand}.`,
        }))
      : []),
  ];

  const isLoading = lowStockQuery.isLoading || expiryQuery.isLoading;

  return (
    <div>
      <PageHeader title="Cảnh báo tồn kho" description="Cảnh báo tồn thấp và hàng sắp hết hạn lấy trực tiếp từ backend WMS." />
      <div className="flex gap-2 mb-6">
        <Button variant={filter === 'All' ? 'primary' : 'outline'} onClick={() => setFilter('All')}>Tất cả</Button>
        <Button variant={filter === 'LowStock' ? 'primary' : 'outline'} onClick={() => setFilter('LowStock')}>Tồn kho thấp</Button>
        <Button variant={filter === 'ExpirySoon' ? 'primary' : 'outline'} onClick={() => setFilter('ExpirySoon')}>Cận date</Button>
      </div>
      <div className="space-y-4">
        {isLoading ? <div className="text-center py-10 text-slate-500">Đang tải cảnh báo...</div> : alerts.map((alert) => (
          <div key={alert.id} className={`card p-5 border-l-4 ${alert.type === 'LowStock' ? 'border-amber-500 bg-amber-50/20' : 'border-orange-500 bg-orange-50/20'}`}>
            <div className="flex gap-4 items-start">
              <AlertIcon type={alert.type} />
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-800">{alert.title}</h3>
                <p className="text-slate-600 mt-1">{alert.message}</p>
              </div>
            </div>
          </div>
        ))}
        {!isLoading && alerts.length === 0 && <div className="text-center py-10 text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">Không có cảnh báo nào.</div>}
      </div>
    </div>
  );
};

export default InventoryAlerts;
