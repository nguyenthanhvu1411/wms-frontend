import { Navigate, Route, Routes } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import AppLayout from '../layouts/AppLayout';
import ProtectedRoute from './ProtectedRoute';

import Login from '../pages/auth/Login';
import ChangePassword from '../pages/auth/ChangePassword';
import Dashboard from '../pages/dashboard/Dashboard';

import WarehouseList from '../pages/master/WarehouseList';
import ProductList from '../pages/master/ProductList';
import BarcodeScannerPage from '../pages/scanner/BarcodeScannerPage';
import CategoryList from '../pages/master/CategoryList';
import UnitOfMeasureList from '../pages/master/UnitOfMeasureList';
import VendorList from '../pages/master/VendorList';
import LocationList from '../pages/master/LocationList';

import PurchaseOrderList from '../pages/inbound/PurchaseOrderList';
import InboundReceiptList from '../pages/inbound/InboundReceiptList';

import SalesOrderList from '../pages/outbound/SalesOrderList';
import PickingOrderList from '../pages/outbound/PickingOrderList';

import InventoryList from '../pages/inventory/InventoryList';
import LocationInventory from '../pages/inventory/LocationInventory';
import LotInventory from '../pages/inventory/LotInventory';
import InventoryAlerts from '../pages/inventory/InventoryAlerts';

import TransferOrderList from '../pages/transfer/TransferOrderList';
import CycleCountList from '../pages/cycle-count/CycleCountList';

import InboundReport from '../pages/reports/InboundReport';
import OutboundReport from '../pages/reports/OutboundReport';
import InventorySnapshotReport from '../pages/reports/InventorySnapshotReport';

import UserList from '../pages/system/UserList';
import RoleList from '../pages/system/RoleList';
import AuditLog from '../pages/system/AuditLog';
import SystemSettings from '../pages/system/SystemSettings';

import Unauthorized from '../pages/error/Unauthorized';
import NotFound from '../pages/error/NotFound';

const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<div>Quên mật khẩu</div>} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<ProtectedRoute requiredPermission="dashboard.view"><Dashboard /></ProtectedRoute>} />

          <Route path="/warehouses" element={<ProtectedRoute requiredPermission="warehouse.view"><WarehouseList /></ProtectedRoute>} />
          <Route path="/locations" element={<ProtectedRoute requiredPermission="location.view"><LocationList /></ProtectedRoute>} />
          <Route path="/products" element={<ProtectedRoute requiredPermission="product.view"><ProductList /></ProtectedRoute>} />
          <Route path="/scanner" element={<ProtectedRoute requiredPermission="product.view"><BarcodeScannerPage /></ProtectedRoute>} />
          <Route path="/categories" element={<ProtectedRoute requiredPermission="category.view"><CategoryList /></ProtectedRoute>} />
          <Route path="/uoms" element={<ProtectedRoute requiredPermission="uom.view"><UnitOfMeasureList /></ProtectedRoute>} />
          <Route path="/vendors" element={<ProtectedRoute requiredPermission="supplier.view"><VendorList /></ProtectedRoute>} />

          <Route path="/purchase-orders" element={<ProtectedRoute requiredPermission="purchase_order.view"><PurchaseOrderList /></ProtectedRoute>} />
          <Route path="/inbound-receipts" element={<ProtectedRoute requiredPermission="inbound.view"><InboundReceiptList /></ProtectedRoute>} />

          <Route path="/sales-orders" element={<ProtectedRoute requiredPermission="sales_order.view"><SalesOrderList /></ProtectedRoute>} />
          <Route path="/picking-orders" element={<ProtectedRoute requiredPermission="outbound.view"><PickingOrderList /></ProtectedRoute>} />

          <Route path="/inventory" element={<ProtectedRoute requiredPermission="inventory.view"><InventoryList /></ProtectedRoute>} />
          <Route path="/inventory/locations" element={<ProtectedRoute requiredPermission="inventory.view"><LocationInventory /></ProtectedRoute>} />
          <Route path="/inventory/lots" element={<ProtectedRoute requiredPermission="inventory.view"><LotInventory /></ProtectedRoute>} />
          <Route path="/inventory/alerts" element={<ProtectedRoute requiredPermission="inventory.view"><InventoryAlerts /></ProtectedRoute>} />

          <Route path="/transfers" element={<ProtectedRoute requiredPermission="transfer.view"><TransferOrderList /></ProtectedRoute>} />
          <Route path="/cycle-counts" element={<ProtectedRoute requiredPermission="cyclecount.view"><CycleCountList /></ProtectedRoute>} />

          <Route path="/reports/inbound" element={<ProtectedRoute requiredPermission="report.view"><InboundReport /></ProtectedRoute>} />
          <Route path="/reports/outbound" element={<ProtectedRoute requiredPermission="report.view"><OutboundReport /></ProtectedRoute>} />
          <Route path="/reports/snapshot" element={<ProtectedRoute requiredPermission="report.view"><InventorySnapshotReport /></ProtectedRoute>} />

          <Route path="/users" element={<ProtectedRoute requiredPermission="user.view"><UserList /></ProtectedRoute>} />
          <Route path="/roles" element={<ProtectedRoute requiredPermission="role.view"><RoleList /></ProtectedRoute>} />
          <Route path="/audit-logs" element={<ProtectedRoute requiredPermission="system.view"><AuditLog /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute requiredPermission="system.manage"><SystemSettings /></ProtectedRoute>} />
          <Route path="/settings/change-password" element={<ChangePassword />} />
          <Route path="/change-password" element={<ChangePassword />} />

          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
};

export default AppRoutes;
