import client from './axiosClient';
import type { ApiResponse } from '../types/auth';
import type { PagedResult } from './wms.api';

const unwrap = <T>(response: ApiResponse<T>): T => {
  if (!response.success) {
    const apiError = response.error;
    const message = (typeof apiError === 'string' ? apiError : apiError?.message) || response.message || 'Yêu cầu thất bại.';
    throw new Error(message);
  }
  return response.data;
};

export interface PurchaseOrderDto {
  id: number;
  poNumber: string;
  supplierId: number;
  supplierName: string;
  warehouseId: number;
  warehouseName: string;
  status: string;
  orderDate: string;
  expectedDeliveryDate: string | null;
  totalAmount: number;
  currencyCode: string;
  note: string | null;
  lineCount: number;
  createdAt: string;
}

export interface PurchaseOrderDetailDto extends PurchaseOrderDto {
  lines: Array<{
    id: number;
    productId: number;
    sku: string;
    productName: string;
    orderedQty: number;
    receivedQty: number;
    unitPrice: number;
    totalPrice: number;
    note: string | null;
  }>;
}

export interface GoodsReceiptDto {
  id: number;
  receiptNumber: string;
  warehouseId: number;
  warehouseName: string;
  purchaseOrderId: number | null;
  poNumber: string | null;
  supplierId: number;
  supplierName: string;
  status: string;
  expectedDate: string;
  receivedDate: string | null;
  note: string | null;
  lineCount: number;
  createdAt: string;
}

export interface GoodsReceiptDetailDto extends GoodsReceiptDto {
  lines: Array<{
    id: number;
    productId: number;
    productSKU: string;
    productName: string;
    expectedQty: number;
    receivedQty: number;
    lotNumber: string | null;
    expiryDate: string | null;
    unitCost: number;
    putAwayLocationId: number | null;
    putAwayLocationCode: string | null;
  }>;
}

export interface SalesOrderDto {
  id: number;
  soNumber: string;
  customerName: string;
  customerPhone: string | null;
  shippingAddress: string;
  warehouseId: number;
  warehouseName: string;
  status: string;
  orderDate: string;
  requiredDeliveryDate: string | null;
  totalAmount: number;
  shippingFee: number;
  trackingNumber: string | null;
  shippingCarrier: string | null;
  lineCount: number;
  createdAt: string;
}

export interface SalesOrderDetailDto extends SalesOrderDto {
  lines: Array<{
    id: number;
    productId: number;
    sku: string;
    productName: string;
    orderedQty: number;
    pickedQty: number;
    unitPrice: number;
    totalPrice: number;
    note: string | null;
  }>;
}

export interface PickingOrderDto {
  id: number;
  pickingNumber: string;
  salesOrderId: number;
  soNumber: string;
  warehouseId: number;
  warehouseName: string;
  status: string;
  assignedTo: number | null;
  assignedUserName: string | null;
  packageCount: number;
  totalWeight: number | null;
  trackingNumber: string | null;
  shippingCarrier: string | null;
  lineCount: number;
  createdAt: string;
}

export interface TransferOrderDto {
  id: number;
  transferNumber: string;
  fromLocationId: number;
  fromLocationCode: string;
  toLocationId: number;
  toLocationCode: string;
  productId: number;
  productSKU: string;
  productName: string;
  lotNumber: string | null;
  qty: number;
  status: string;
  completedAt: string | null;
  createdAt: string;
}

export interface CycleCountDto {
  id: number;
  warehouseId: number;
  warehouseName: string;
  countDate: string;
  status: string;
  countedByUserId: number | null;
  approvedBy: number | null;
  approvedAt: string | null;
  lineCount: number;
  createdAt: string;
}

export interface UserInfoDto {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: string;
  warehouseId: number | null;
  isActive: boolean;
  permissions: string[];
}

export interface PeriodDataPoint {
  period: string;
  totalQty: number;
  totalValue: number;
  transactionCount: number;
}

export interface InboundOutboundReportDto {
  inboundData: PeriodDataPoint[];
  outboundData: PeriodDataPoint[];
  totalInboundQty: number;
  totalOutboundQty: number;
  totalInboundValue: number;
  totalOutboundValue: number;
}

export interface StockByWarehouseDto {
  warehouseId: number;
  warehouseCode: string;
  warehouseName: string;
  skuCount: number;
  totalQtyOnHand: number;
  totalValue: number;
  lowStockCount: number;
  expiringSoonCount: number;
}

export interface AuditLogDto {
  id: number;
  entityName: string;
  entityId: number;
  action: string;
  oldValues: string | null;
  newValues: string | null;
  changedBy: number;
  changedByName: string;
  changedAt: string;
  ipAddress: string | null;
  module: string | null;
}

export const purchaseOrdersApi = {
  async list(params: Record<string, unknown>) {
    const response = await client.get<ApiResponse<PagedResult<PurchaseOrderDto>>>('/purchase-orders', { params });
    return unwrap(response.data);
  },
  async getById(id: number) {
    const response = await client.get<ApiResponse<PurchaseOrderDetailDto>>(`/purchase-orders/${id}`);
    return unwrap(response.data);
  },
  async confirm(id: number) {
    const response = await client.post<ApiResponse<string>>(`/purchase-orders/${id}/confirm`);
    return unwrap(response.data);
  },
  async cancel(id: number, reason: string) {
    const response = await client.post<ApiResponse<string>>(`/purchase-orders/${id}/cancel`, { reason });
    return unwrap(response.data);
  },
};

export const goodsReceiptsApi = {
  async list(params: Record<string, unknown>) {
    const response = await client.get<ApiResponse<PagedResult<GoodsReceiptDto>>>('/inbound/receipts', { params });
    return unwrap(response.data);
  },
  async getById(id: number) {
    const response = await client.get<ApiResponse<GoodsReceiptDetailDto>>(`/inbound/receipts/${id}`);
    return unwrap(response.data);
  },
  async startReceiving(id: number) {
    const response = await client.post<ApiResponse<string>>(`/inbound/receipts/${id}/start-receiving`);
    return unwrap(response.data);
  },
  async approve(id: number) {
    const response = await client.post<ApiResponse<string>>(`/inbound/receipts/${id}/approve`);
    return unwrap(response.data);
  },
  async cancel(id: number, reason: string) {
    const response = await client.post<ApiResponse<string>>(`/inbound/receipts/${id}/cancel`, { reason });
    return unwrap(response.data);
  },
};

export const salesOrdersApi = {
  async list(params: Record<string, unknown>) {
    const response = await client.get<ApiResponse<PagedResult<SalesOrderDto>>>('/sales-orders', { params });
    return unwrap(response.data);
  },
  async getById(id: number) {
    const response = await client.get<ApiResponse<SalesOrderDetailDto>>(`/sales-orders/${id}`);
    return unwrap(response.data);
  },
  async confirm(id: number) {
    const response = await client.post<ApiResponse<string>>(`/sales-orders/${id}/confirm`);
    return unwrap(response.data);
  },
  async cancel(id: number, reason: string) {
    const response = await client.post<ApiResponse<string>>(`/sales-orders/${id}/cancel`, { reason });
    return unwrap(response.data);
  },
};

export const pickingOrdersApi = {
  async list(params: Record<string, unknown>) {
    const response = await client.get<ApiResponse<PagedResult<PickingOrderDto>>>('/outbound/picking-orders', { params });
    return unwrap(response.data);
  },
  async start(id: number) {
    const response = await client.post<ApiResponse<string>>(`/outbound/picking-orders/${id}/start`);
    return unwrap(response.data);
  },
  async ship(id: number) {
    const response = await client.post<ApiResponse<string>>(`/outbound/picking-orders/${id}/ship`);
    return unwrap(response.data);
  },
  async deliver(id: number) {
    const response = await client.post<ApiResponse<string>>(`/outbound/picking-orders/${id}/deliver`);
    return unwrap(response.data);
  },
  async cancel(id: number, reason: string) {
    const response = await client.post<ApiResponse<string>>(`/outbound/picking-orders/${id}/cancel`, { reason });
    return unwrap(response.data);
  },
};

export const transferOrdersApi = {
  async list(params: Record<string, unknown>) {
    const response = await client.get<ApiResponse<PagedResult<TransferOrderDto>>>('/transfer', { params });
    return unwrap(response.data);
  },
  async approve(id: number) {
    const response = await client.post<ApiResponse<string>>(`/transfer/${id}/approve`);
    return unwrap(response.data);
  },
  async start(id: number) {
    const response = await client.post<ApiResponse<string>>(`/transfer/${id}/start`);
    return unwrap(response.data);
  },
  async complete(id: number) {
    const response = await client.post<ApiResponse<string>>(`/transfer/${id}/confirm-transfer`);
    return unwrap(response.data);
  },
  async cancel(id: number, reason: string) {
    const response = await client.post<ApiResponse<string>>(`/transfer/${id}/cancel`, { reason });
    return unwrap(response.data);
  },
};

export const cycleCountsApi = {
  async list(params: Record<string, unknown>) {
    const response = await client.get<ApiResponse<PagedResult<CycleCountDto>>>('/inventory/cycle-count', { params });
    return unwrap(response.data);
  },
  async approve(id: number) {
    const response = await client.post<ApiResponse<string>>(`/inventory/cycle-count/${id}/approve`);
    return unwrap(response.data);
  },
  async cancel(id: number) {
    const response = await client.post<ApiResponse<string>>(`/inventory/cycle-count/${id}/cancel`);
    return unwrap(response.data);
  },
};

export const usersApi = {
  async list(params: Record<string, unknown>) {
    const response = await client.get<ApiResponse<PagedResult<UserInfoDto>>>('/users', { params });
    return unwrap(response.data);
  },
  async delete(id: number) {
    await client.delete(`/users/${id}`);
  },
  async activate(id: number) {
    const response = await client.post<ApiResponse<string>>(`/users/${id}/activate`);
    return unwrap(response.data);
  },
  async unlock(id: number) {
    const response = await client.post<ApiResponse<string>>(`/users/${id}/unlock`);
    return unwrap(response.data);
  },
};

export const reportsApi = {
  async inboundOutbound(params: { dateFrom: string; dateTo: string; groupBy?: string; warehouseId?: number }) {
    const response = await client.get<ApiResponse<InboundOutboundReportDto>>('/reports/inbound-outbound', { params });
    return unwrap(response.data);
  },
  async stockByWarehouse() {
    const response = await client.get<ApiResponse<StockByWarehouseDto[]>>('/reports/stock-by-warehouse');
    return unwrap(response.data);
  },
  async auditTrail(params: Record<string, unknown>) {
    const response = await client.get<ApiResponse<PagedResult<AuditLogDto>>>('/reports/audit-trail', { params });
    return unwrap(response.data);
  },
};
