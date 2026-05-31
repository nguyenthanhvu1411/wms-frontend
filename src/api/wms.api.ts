import client from './axiosClient';
import type { ApiResponse } from '../types/auth';

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

const unwrap = <T>(response: ApiResponse<T>): T => {
  if (!response.success) {
    const apiError = response.error;
    const message = (typeof apiError === 'string' ? apiError : apiError?.message) || response.message || 'Yêu cầu thất bại.';
    throw new Error(message);
  }
  return response.data;
};

export interface CategoryDto {
  id: number;
  code: string;
  name: string;
  parentCategoryId: number | null;
  parentName: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
}

export interface UomDto {
  id: number;
  code: string;
  name: string;
  baseUomId: number | null;
  baseUomCode: string | null;
  conversionFactor: number;
  isActive: boolean;
  productCount: number;
}

export interface ProductDto {
  id: number;
  sku: string;
  barcode: string | null;
  productName: string;
  categoryId: number | null;
  categoryName: string | null;
  baseUomId: number;
  baseUomCode: string;
  minStockQty: number;
  maxStockQty: number;
  reorderPoint: number;
  weight: number | null;
  dimensions: string | null;
  isLotTracked: boolean;
  isSerialTracked: boolean;
  shelfLifeDays: number | null;
  imageUrl: string | null;
  isActive: boolean;
}

export interface SupplierDto {
  id: number;
  code: string;
  name: string;
  contactPerson: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  taxCode: string | null;
  paymentTermDays: number;
  leadTimeDays: number;
  rating: number | null;
  isActive: boolean;
  totalPOs: number;
  createdAt: string;
}

export interface WarehouseDto {
  id: number;
  code: string;
  name: string;
  type: string;
  address: string | null;
  city: string | null;
  province: string | null;
  phoneNumber: string | null;
  managerId: number | null;
  managerName: string | null;
  totalArea: number | null;
  storageCapacity: number | null;
  isActive: boolean;
}

export interface LocationDto {
  id: number;
  warehouseId: number;
  locationCode: string;
  zone: string;
  aisle: string;
  rack: string;
  bin: string;
  locationType: string;
  maxWeight: number | null;
  capacity: number;
  width: number | null;
  height: number | null;
  depth: number | null;
  isActive: boolean;
}

export interface StockBalanceDto {
  id: number;
  productId: number;
  productSKU: string;
  productName: string;
  locationId: number;
  locationCode: string;
  warehouseId: number;
  warehouseName: string;
  lotNumber: string | null;
  expiryDate: string | null;
  qtyOnHand: number;
  qtyReserved: number;
  qtyAvailable: number;
  unitCost: number;
  lastTransactionDate: string | null;
}

export interface StockTransactionDto {
  id: number;
  transactionType: string;
  productId: number;
  productSKU: string;
  quantity: number;
  unitCost: number;
  referenceType: string | null;
  referenceId: number | null;
  transactionDate: string;
  note: string | null;
  createdAt: string;
}

export const productsApi = {
  async list(params: Record<string, unknown>) {
    const res = await client.get<ApiResponse<PagedResult<ProductDto>>>('/products', { params });
    return unwrap(res.data);
  },
  async create(payload: unknown) {
    const res = await client.post<ApiResponse<ProductDto>>('/products', payload);
    return unwrap(res.data);
  },
  async update(id: number, payload: unknown) {
    const res = await client.put<ApiResponse<ProductDto>>(`/products/${id}`, payload);
    return unwrap(res.data);
  },
  async uploadImage(id: number, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await client.post<ApiResponse<string>>(`/products/${id}/upload-image`, formData);
    return unwrap(res.data);
  },
  async delete(id: number) {
    await client.delete(`/products/${id}`);
  },
};

export const categoriesApi = {
  async list(params: Record<string, unknown>) {
    const res = await client.get<ApiResponse<PagedResult<CategoryDto>>>('/categories', { params });
    return unwrap(res.data);
  },
  async create(payload: unknown) {
    const res = await client.post<ApiResponse<CategoryDto>>('/categories', payload);
    return unwrap(res.data);
  },
  async update(id: number, payload: unknown) {
    const res = await client.put<ApiResponse<CategoryDto>>(`/categories/${id}`, payload);
    return unwrap(res.data);
  },
  async delete(id: number) {
    await client.delete(`/categories/${id}`);
  },
};

export const uomsApi = {
  async list(isActive = true) {
    const res = await client.get<ApiResponse<UomDto[]>>('/uom', { params: { isActive } });
    return unwrap(res.data);
  },
  async create(payload: unknown) {
    const res = await client.post<ApiResponse<UomDto>>('/uom', payload);
    return unwrap(res.data);
  },
  async update(id: number, payload: unknown) {
    const res = await client.put<ApiResponse<UomDto>>(`/uom/${id}`, payload);
    return unwrap(res.data);
  },
  async delete(id: number) {
    await client.delete(`/uom/${id}`);
  },
};

export const suppliersApi = {
  async list(params: Record<string, unknown>) {
    const res = await client.get<ApiResponse<PagedResult<SupplierDto>>>('/suppliers', { params });
    return unwrap(res.data);
  },
  async create(payload: unknown) {
    const res = await client.post<ApiResponse<SupplierDto>>('/suppliers', payload);
    return unwrap(res.data);
  },
  async update(id: number, payload: unknown) {
    const res = await client.put<ApiResponse<SupplierDto>>(`/suppliers/${id}`, payload);
    return unwrap(res.data);
  },
  async delete(id: number) {
    await client.delete(`/suppliers/${id}`);
  },
};

export const warehousesApi = {
  async list() {
    const res = await client.get<ApiResponse<WarehouseDto[]>>('/warehouses');
    return unwrap(res.data);
  },
  async create(payload: unknown) {
    const res = await client.post<ApiResponse<WarehouseDto>>('/warehouses', payload);
    return unwrap(res.data);
  },
  async update(id: number, payload: unknown) {
    const res = await client.put<ApiResponse<WarehouseDto>>(`/warehouses/${id}`, payload);
    return unwrap(res.data);
  },
  async delete(id: number) {
    await client.delete(`/warehouses/${id}`);
  },
  async locations(warehouseId: number, zone?: string) {
    const res = await client.get<ApiResponse<LocationDto[]>>(`/warehouses/${warehouseId}/locations`, { params: { zone } });
    return unwrap(res.data);
  },
  async createLocation(warehouseId: number, payload: unknown) {
    const res = await client.post<ApiResponse<LocationDto>>(`/warehouses/${warehouseId}/locations`, payload);
    return unwrap(res.data);
  },
  async updateLocation(warehouseId: number, locationId: number, payload: unknown) {
    const res = await client.put<ApiResponse<LocationDto>>(`/warehouses/${warehouseId}/locations/${locationId}`, payload);
    return unwrap(res.data);
  },
  async deleteLocation(warehouseId: number, locationId: number) {
    await client.delete(`/warehouses/${warehouseId}/locations/${locationId}`);
  },
};

export const inventoryRealApi = {
  async stock(params: Record<string, unknown>) {
    const res = await client.get<ApiResponse<PagedResult<StockBalanceDto>>>('/inventory/stock', { params });
    return unwrap(res.data);
  },
  async adjust(payload: unknown) {
    const res = await client.post<ApiResponse<StockTransactionDto>>('/inventory/adjust', payload);
    return unwrap(res.data);
  },
  async lowStock(warehouseId?: number) {
    const res = await client.get<ApiResponse<Array<{
      productId: number;
      sku: string;
      productName: string;
      categoryName: string | null;
      warehouseId: number;
      warehouseName: string;
      totalOnHand: number;
      minStockQty: number;
      shortage: number;
      uomCode: string;
    }>>>('/inventory/low-stock', { params: { warehouseId } });
    return unwrap(res.data);
  },
  async expirySoon(daysThreshold = 30) {
    const res = await client.get<ApiResponse<Array<{
      productId: number;
      sku: string;
      productName: string;
      locationId: number;
      locationCode: string;
      lotNumber: string | null;
      expiryDate: string;
      daysUntilExpiry: number;
      qtyOnHand: number;
    }>>>('/inventory/expiry-soon', { params: { daysThreshold } });
    return unwrap(res.data);
  },
};
