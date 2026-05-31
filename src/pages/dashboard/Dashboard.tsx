import { Package, TrendingUp, AlertTriangle, Truck, ArrowRight } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';

const StatCard = ({ title, value, icon, trend, alert = false }: { title: string, value: string | number, icon: React.ReactNode, trend: string, alert?: boolean }) => (
  <div className={`card p-5 border-l-4 ${alert ? 'border-red-500 bg-red-50/30' : 'border-blue-500'}`}>
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-semibold text-slate-500 mb-1">{title}</p>
        <h3 className={`text-3xl font-bold ${alert ? 'text-red-700' : 'text-slate-800'}`}>{value}</h3>
      </div>
      <div className={`p-3 rounded-xl ${alert ? 'bg-red-100 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
        {icon}
      </div>
    </div>
    <div className="mt-4 flex items-center text-sm">
      <TrendingUp size={16} className={`mr-1 ${alert ? 'text-red-500' : 'text-emerald-500'}`} />
      <span className={alert ? 'text-red-600 font-medium' : 'text-emerald-600 font-medium'}>{trend}</span>
      <span className="text-slate-400 ml-1">so với hôm qua</span>
    </div>
  </div>
);

const Dashboard = () => {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Tổng quan WMS" 
        description="Theo dõi các chỉ số hoạt động kho theo thời gian thực."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Đơn mua hàng (PO) cần duyệt" value="12" icon={<Package size={24} />} trend="+2" />
        <StatCard title="Đơn bán hàng (SO) chờ xuất" value="45" icon={<Truck size={24} />} trend="+15" />
        <StatCard title="Tổng sản phẩm đang lưu trữ" value="8,492" icon={<Package size={24} />} trend="+120" />
        <StatCard title="Sản phẩm tồn kho thấp" value="8" icon={<AlertTriangle size={24} />} trend="+3" alert />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800 text-lg">Hoạt động Nhập / Xuất (7 ngày qua)</h3>
            <Button variant="outline" size="sm">Xem báo cáo chi tiết</Button>
          </div>
          <div className="h-[300px] flex items-end justify-between gap-2 border-b border-slate-200 pb-4 relative">
            {/* Fake Chart Lines */}
            <div className="absolute top-0 left-0 w-full border-t border-slate-100" />
            <div className="absolute top-1/4 left-0 w-full border-t border-slate-100" />
            <div className="absolute top-2/4 left-0 w-full border-t border-slate-100" />
            <div className="absolute top-3/4 left-0 w-full border-t border-slate-100" />
            
            {/* Fake Chart Bars */}
            {[40, 70, 45, 90, 65, 80, 100].map((h, i) => (
              <div key={i} className="w-full max-w-[40px] flex flex-col justify-end gap-1 group relative z-10">
                <div className="w-full bg-blue-500 rounded-t-sm transition-all hover:brightness-110" style={{ height: `${h}%` }} title={`Nhập: ${h * 10}`} />
                <div className="w-full bg-emerald-400 rounded-t-sm transition-all hover:brightness-110" style={{ height: `${h * 0.7}%` }} title={`Xuất: ${Math.round(h * 0.7 * 10)}`} />
                <span className="text-xs text-slate-500 text-center mt-2 font-medium">T{i+2}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex items-center gap-2"><div className="w-3 h-3 bg-blue-500 rounded-full"/> <span className="text-sm font-medium text-slate-600">Nhập kho (Inbound)</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 bg-emerald-400 rounded-full"/> <span className="text-sm font-medium text-slate-600">Xuất kho (Outbound)</span></div>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-bold text-slate-800 text-lg mb-6 flex items-center gap-2">
            <AlertTriangle className="text-amber-500" size={20} /> 
            Cần chú ý ngay
          </h3>
          <div className="space-y-4">
            {[
              { t: 'LG OLED TV C3 65"', m: 'Tồn kho dưới định mức (3/5)', c: 'text-red-600', bg: 'bg-red-50' },
              { t: 'MacBook Air M3', m: 'Sắp hết hạn bảo hành (2 lô)', c: 'text-amber-600', bg: 'bg-amber-50' },
              { t: 'Samsung S24 Ultra', m: 'Lệch tồn kho kiểm kê (+2)', c: 'text-blue-600', bg: 'bg-blue-50' },
              { t: 'Thực phẩm đông lạnh', m: 'Sắp hết hạn sử dụng (7 ngày)', c: 'text-red-600', bg: 'bg-red-50' },
            ].map((a, i) => (
              <div key={i} className={`p-4 rounded-xl ${a.bg} border border-transparent hover:border-black/5 transition-colors flex items-center justify-between group cursor-pointer`}>
                <div>
                  <h4 className={`font-semibold ${a.c}`}>{a.t}</h4>
                  <p className="text-sm text-slate-600 mt-1">{a.m}</p>
                </div>
                <ArrowRight size={16} className={`${a.c} opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0`} />
              </div>
            ))}
          </div>
          <Button variant="outline" className="w-full mt-6">Xem tất cả cảnh báo</Button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
