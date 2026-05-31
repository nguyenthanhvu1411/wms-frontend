import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';
import { hasPermission as canAccess } from '../utils/permissions';
import {
  LayoutDashboard,
  Building2,
  Package,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowRightLeft,
  Settings,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import clsx from 'clsx';
import { APP_NAME } from '../utils/constants';

interface MenuItem {
  id: string;
  title: string;
  icon?: React.ReactNode;
  path?: string;
  permission?: string;
  children?: MenuItem[];
}

const MENU_ITEMS: MenuItem[] = [
  { id: 'dashboard', title: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/dashboard', permission: 'dashboard.view' },
  {
    id: 'master',
    title: 'Dữ liệu nền',
    icon: <Building2 size={20} />,
    children: [
      { id: 'warehouses', title: 'Kho bãi', path: '/warehouses', permission: 'warehouse.view' },
      { id: 'locations', title: 'Vị trí (Location)', path: '/locations', permission: 'location.view' },
      { id: 'products', title: 'Sản phẩm', path: '/products', permission: 'product.view' },
      { id: 'scanner', title: 'Máy quét barcode', path: '/scanner', permission: 'product.view' },
      { id: 'categories', title: 'Danh mục', path: '/categories', permission: 'category.view' },
      { id: 'uoms', title: 'Đơn vị tính', path: '/uoms', permission: 'uom.view' },
      { id: 'vendors', title: 'Nhà cung cấp', path: '/vendors', permission: 'supplier.view' },
    ],
  },
  {
    id: 'inbound',
    title: 'Nhập kho',
    icon: <ArrowDownToLine size={20} />,
    children: [
      { id: 'po', title: 'Đơn mua hàng (PO)', path: '/purchase-orders', permission: 'purchase_order.view' },
      { id: 'gr', title: 'Phiếu nhập (GR)', path: '/inbound-receipts', permission: 'inbound.view' },
    ],
  },
  {
    id: 'outbound',
    title: 'Xuất kho',
    icon: <ArrowUpFromLine size={20} />,
    children: [
      { id: 'so', title: 'Đơn bán hàng (SO)', path: '/sales-orders', permission: 'sales_order.view' },
      { id: 'picking', title: 'Phiếu xuất & Nhặt hàng', path: '/picking-orders', permission: 'outbound.view' },
    ],
  },
  {
    id: 'inventory',
    title: 'Tồn kho',
    icon: <Package size={20} />,
    children: [
      { id: 'stock', title: 'Tổng quan tồn kho', path: '/inventory', permission: 'inventory.view' },
      { id: 'stock-locations', title: 'Tồn kho vị trí', path: '/inventory/locations', permission: 'inventory.view' },
      { id: 'stock-lots', title: 'Tồn kho theo lô', path: '/inventory/lots', permission: 'inventory.view' },
      { id: 'stock-alerts', title: 'Cảnh báo tồn kho', path: '/inventory/alerts', permission: 'inventory.view' },
    ],
  },
  { id: 'transfer', title: 'Chuyển kho', icon: <ArrowRightLeft size={20} />, path: '/transfers', permission: 'transfer.view' },
  { id: 'cycle-count', title: 'Kiểm kê', icon: <Package size={20} />, path: '/cycle-counts', permission: 'cyclecount.view' },
  {
    id: 'reports',
    title: 'Báo cáo',
    icon: <LayoutDashboard size={20} />,
    children: [
      { id: 'report-inbound', title: 'Báo cáo Nhập', path: '/reports/inbound', permission: 'report.view' },
      { id: 'report-outbound', title: 'Báo cáo Xuất', path: '/reports/outbound', permission: 'report.view' },
      { id: 'report-snapshot', title: 'Báo cáo Tồn kho', path: '/reports/snapshot', permission: 'report.view' },
    ],
  },
  {
    id: 'system',
    title: 'Hệ thống',
    icon: <Settings size={20} />,
    children: [
      { id: 'users', title: 'Người dùng', path: '/users', permission: 'user.view' },
      { id: 'roles', title: 'Phân quyền', path: '/roles', permission: 'role.view' },
      { id: 'audit-logs', title: 'Audit Logs', path: '/audit-logs', permission: 'system.view' },
      { id: 'settings', title: 'Cài đặt hệ thống', path: '/settings', permission: 'system.manage' },
    ],
  },
];

const Sidebar = () => {
  const { user } = useAuthStore();
  const { sidebarCollapsed, openMenus, toggleMenu, setSidebarCollapsed } = useUIStore();

  const hasPermission = (permission?: string) => {
    if (!permission) return true;
    return canAccess(user, permission);
  };

  const renderMenuItem = (item: MenuItem, isChild = false) => {
    if (!hasPermission(item.permission)) return null;

    if (item.children) {
      // Check if any child has permission
      const hasChildPermission = item.children.some((child) => hasPermission(child.permission));
      if (!hasChildPermission) return null;

      const isOpen = openMenus.includes(item.id);

      return (
        <div key={item.id} className="mb-1">
          <button
            onClick={() => {
              if (sidebarCollapsed) setSidebarCollapsed(false);
              toggleMenu(item.id);
            }}
            className={clsx(
              'w-full sidebar-link flex items-center justify-between',
              isOpen && 'text-white'
            )}
            title={sidebarCollapsed ? item.title : undefined}
          >
            <div className="flex items-center gap-3">
              {item.icon}
              {!sidebarCollapsed && <span>{item.title}</span>}
            </div>
            {!sidebarCollapsed && (
              <ChevronDown
                size={16}
                className={clsx('transition-transform duration-200', isOpen ? 'rotate-180' : '')}
              />
            )}
          </button>
          
          {isOpen && !sidebarCollapsed && (
            <div className="mt-1 ml-4 pl-4 border-l border-slate-700/50 space-y-1">
              {item.children.map((child) => renderMenuItem(child, true))}
            </div>
          )}
        </div>
      );
    }

    return (
      <NavLink
        key={item.id}
        to={item.path!}
        className={({ isActive }) =>
          clsx('sidebar-link mb-1', isActive && 'active', isChild && 'text-sm py-2')
        }
        title={sidebarCollapsed ? item.title : undefined}
      >
        {!isChild && item.icon}
        {(!sidebarCollapsed || isChild) && <span>{item.title}</span>}
      </NavLink>
    );
  };

  return (
    <aside
      className={clsx(
        'bg-slate-900 text-slate-300 h-screen transition-all duration-300 flex flex-col fixed lg:sticky top-0 z-30',
        sidebarCollapsed ? 'w-20' : 'w-64'
      )}
    >
      <div className="h-16 flex items-center justify-center border-b border-slate-800 px-4">
        <div className="font-bold text-xl text-white tracking-wider flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
            <Package size={20} className="text-white" />
          </div>
          {!sidebarCollapsed && <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">{APP_NAME}</span>}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-3 custom-scrollbar">
        {MENU_ITEMS.map((item) => renderMenuItem(item))}
      </div>

      <div className="p-4 border-t border-slate-800">
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="w-full flex items-center justify-center p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 transition-colors"
        >
          {sidebarCollapsed ? <ChevronRight size={20} /> : <div className="flex items-center gap-2"><ChevronRight size={18} className="rotate-180" /> <span>Thu gọn</span></div>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
