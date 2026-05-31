import axiosClient from './axiosClient';
import type { ApiResponse } from '../types/auth';

export type WarehouseTypeValue = 1 | 2 | 3 | 4;

export interface WarehouseDto {
  id: number;
  code: string;
  name: string;
  type: WarehouseTypeValue;
  address: string | null;
  city: string | null;
  province: string | null;
  phoneNumber: string | null;
  totalArea: number | null;
  storageCapacity: number | null;
  isActive: boolean;
}

export interface WarehouseFormValues {
  code: string;
  name: string;
  type: WarehouseTypeValue;
  address?: string;
  city?: string;
  province?: string;
  phoneNumber?: string;
  totalArea: number | null;
  storageCapacity: number | null;
  isActive: boolean;
}

export type LocationTypeValue = 'Picking' | 'Bulk' | 'Receiving' | 'Staging' | 'QC';

export interface LocationDto {
  id: number;
  warehouseId: number;
  locationCode: string;
  zone: string;
  aisle: string;
  rack: string;
  bin: string;
  locationType: LocationTypeValue;
  maxWeight: number | null;
  capacity: number;
  width: number | null;
  height: number | null;
  depth: number | null;
  isActive: boolean;
}

export interface LocationFormValues {
  warehouseId: number;
  locationCode: string;
  zone: string;
  aisle: string;
  rack: string;
  bin: string;
  locationType: LocationTypeValue;
  maxWeight: number | null;
  capacity: number;
  width: number | null;
  height: number | null;
  depth: number | null;
  isActive: boolean;
}

type WarehouseResponse = Partial<Record<keyof WarehouseDto, unknown>> & {
  Id?: unknown;
  Code?: unknown;
  Name?: unknown;
  Type?: unknown;
  Address?: unknown;
  City?: unknown;
  Province?: unknown;
  PhoneNumber?: unknown;
  TotalArea?: unknown;
  StorageCapacity?: unknown;
  IsActive?: unknown;
};

type LocationResponse = Partial<Record<keyof LocationDto, unknown>> & {
  Id?: unknown;
  WarehouseId?: unknown;
  LocationCode?: unknown;
  Zone?: unknown;
  Aisle?: unknown;
  Rack?: unknown;
  Bin?: unknown;
  LocationType?: unknown;
  MaxWeight?: unknown;
  Capacity?: unknown;
  Width?: unknown;
  Height?: unknown;
  Depth?: unknown;
  IsActive?: unknown;
};

export const warehouseTypeOptions: { value: WarehouseTypeValue; label: string }[] = [
  { value: 1, label: 'Kho thường' },
  { value: 2, label: 'Kho lạnh' },
  { value: 3, label: 'Kho nguy hiểm' },
  { value: 4, label: 'Kho trung chuyển' },
];

export const getWarehouseTypeLabel = (type: number | string | null | undefined) => {
  const normalizedType = normalizeWarehouseType(type);
  return warehouseTypeOptions.find((item) => item.value === normalizedType)?.label ?? 'Không xác định';
};

const normalizeWarehouseType = (type: unknown): WarehouseTypeValue => {
  if (typeof type === 'number' && [1, 2, 3, 4].includes(type)) return type as WarehouseTypeValue;

  if (typeof type === 'string') {
    const numeric = Number(type);
    if ([1, 2, 3, 4].includes(numeric)) return numeric as WarehouseTypeValue;

    const map: Record<string, WarehouseTypeValue> = {
      standard: 1,
      cold: 2,
      coldstorage: 2,
      hazardous: 3,
      dangerous: 3,
      transit: 4,
      bonded: 4,
      virtual: 4,
    };
    return map[type.replace(/\s/g, '').toLowerCase()] ?? 1;
  }

  return 1;
};

const normalizeLocationType = (type: unknown): LocationTypeValue => {
  if (typeof type === 'number') {
    const map: Record<number, LocationTypeValue> = {
      1: 'Picking',
      2: 'Bulk',
      3: 'Receiving',
      4: 'Staging',
      5: 'QC',
    };
    return map[type] ?? 'Picking';
  }

  if (typeof type === 'string') {
    const normalized = type.trim().toLowerCase();
    const map: Record<string, LocationTypeValue> = {
      '1': 'Picking',
      picking: 'Picking',
      '2': 'Bulk',
      bulk: 'Bulk',
      '3': 'Receiving',
      receiving: 'Receiving',
      '4': 'Staging',
      staging: 'Staging',
      '5': 'QC',
      qc: 'QC',
    };
    return map[normalized] ?? 'Picking';
  }

  return 'Picking';
};

const toLocationTypeNumber = (type: LocationTypeValue): number => {
  const map: Record<LocationTypeValue, number> = {
    Picking: 1,
    Bulk: 2,
    Receiving: 3,
    Staging: 4,
    QC: 5,
  };
  return map[type];
};

const nullableString = (value: unknown): string | null => {
  if (value == null) return null;
  const text = String(value).trim();
  return text ? text : null;
};

const nullableNumber = (value: unknown): number | null => {
  if (value === '' || value == null) return null;
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
};

export const normalizeWarehouse = (response: WarehouseResponse): WarehouseDto => ({
  id: Number(response.id ?? response.Id ?? 0),
  code: String(response.code ?? response.Code ?? ''),
  name: String(response.name ?? response.Name ?? ''),
  type: normalizeWarehouseType(response.type ?? response.Type),
  address: nullableString(response.address ?? response.Address),
  city: nullableString(response.city ?? response.City),
  province: nullableString(response.province ?? response.Province),
  phoneNumber: nullableString(response.phoneNumber ?? response.PhoneNumber),
  totalArea: nullableNumber(response.totalArea ?? response.TotalArea),
  storageCapacity: nullableNumber(response.storageCapacity ?? response.StorageCapacity),
  isActive: Boolean(response.isActive ?? response.IsActive ?? true),
});

export const normalizeLocation = (response: LocationResponse): LocationDto => ({
  id: Number(response.id ?? response.Id ?? 0),
  warehouseId: Number(response.warehouseId ?? response.WarehouseId ?? 0),
  locationCode: String(response.locationCode ?? response.LocationCode ?? ''),
  zone: String(response.zone ?? response.Zone ?? ''),
  aisle: String(response.aisle ?? response.Aisle ?? ''),
  rack: String(response.rack ?? response.Rack ?? ''),
  bin: String(response.bin ?? response.Bin ?? ''),
  locationType: normalizeLocationType(response.locationType ?? response.LocationType),
  maxWeight: nullableNumber(response.maxWeight ?? response.MaxWeight),
  capacity: nullableNumber(response.capacity ?? response.Capacity) ?? 0,
  width: nullableNumber(response.width ?? response.Width),
  height: nullableNumber(response.height ?? response.Height),
  depth: nullableNumber(response.depth ?? response.Depth),
  isActive: Boolean(response.isActive ?? response.IsActive ?? true),
});

export const toWarehousePayload = (form: WarehouseFormValues, mode: 'create' | 'update') => {
  const commonPayload = {
    Name: form.name,
    Type: Number(form.type),
    Address: nullableString(form.address),
    City: nullableString(form.city),
    Province: nullableString(form.province),
    PhoneNumber: nullableString(form.phoneNumber),
    TotalArea: nullableNumber(form.totalArea),
    StorageCapacity: nullableNumber(form.storageCapacity),
  };

  if (mode === 'create') {
    return {
      Code: form.code,
      ...commonPayload,
    };
  }

  return {
    ...commonPayload,
    IsActive: form.isActive,
  };
};

export const toLocationPayload = (form: LocationFormValues, mode: 'create' | 'update') => {
  const commonPayload = {
    Zone: form.zone,
    Aisle: form.aisle,
    Rack: form.rack,
    Bin: form.bin,
    LocationType: toLocationTypeNumber(form.locationType),
    MaxWeight: nullableNumber(form.maxWeight),
    Capacity: nullableNumber(form.capacity) ?? 0,
  };

  if (mode === 'create') {
    return {
      WarehouseId: Number(form.warehouseId),
      LocationCode: form.locationCode,
      ...commonPayload,
      Width: nullableNumber(form.width),
      Height: nullableNumber(form.height),
      Depth: nullableNumber(form.depth),
    };
  }

  return {
    WarehouseId: Number(form.warehouseId),
    ...commonPayload,
    Width: nullableNumber(form.width),
    Height: nullableNumber(form.height),
    Depth: nullableNumber(form.depth),
    IsActive: form.isActive,
  };
};

const unwrap = <T>(response: ApiResponse<T>): T => {
  if (!response.success) {
    const apiError = response.error;
    const message = (typeof apiError === 'string' ? apiError : apiError?.message) || response.message || 'Yêu cầu thất bại.';
    throw new Error(message);
  }
  return response.data;
};

export const warehouseApi = {
  async getAll(): Promise<WarehouseDto[]> {
    const response = await axiosClient.get<ApiResponse<WarehouseResponse[]>>('/warehouses');
    return unwrap(response.data).map(normalizeWarehouse);
  },

  async getById(id: number): Promise<WarehouseDto> {
    const response = await axiosClient.get<ApiResponse<WarehouseResponse>>(`/warehouses/${id}`);
    return normalizeWarehouse(unwrap(response.data));
  },

  async create(data: WarehouseFormValues): Promise<WarehouseDto> {
    const response = await axiosClient.post<ApiResponse<WarehouseResponse>>('/warehouses', toWarehousePayload(data, 'create'));
    return normalizeWarehouse(unwrap(response.data));
  },

  async update(id: number, data: WarehouseFormValues): Promise<WarehouseDto> {
    const response = await axiosClient.put<ApiResponse<WarehouseResponse>>(`/warehouses/${id}`, toWarehousePayload(data, 'update'));
    return normalizeWarehouse(unwrap(response.data));
  },

  async delete(id: number): Promise<void> {
    await axiosClient.delete(`/warehouses/${id}`);
  },

  async getLocations(warehouseId: number, zone?: string): Promise<LocationDto[]> {
    const response = await axiosClient.get<ApiResponse<LocationResponse[]>>(`/warehouses/${warehouseId}/locations`, {
      params: { zone: zone || undefined },
    });
    return unwrap(response.data).map(normalizeLocation);
  },

  async getAllLocations(zone?: string): Promise<LocationDto[]> {
    const response = await axiosClient.get<ApiResponse<LocationResponse[]>>('/warehouses/locations', {
      params: { zone: zone || undefined },
    });
    return unwrap(response.data).map(normalizeLocation);
  },

  async createLocation(data: LocationFormValues): Promise<LocationDto> {
    const response = await axiosClient.post<ApiResponse<LocationResponse>>(
      `/warehouses/${data.warehouseId}/locations`,
      toLocationPayload(data, 'create')
    );
    return normalizeLocation(unwrap(response.data));
  },

  async updateLocation(warehouseId: number, locationId: number, data: LocationFormValues): Promise<LocationDto> {
    const response = await axiosClient.put<ApiResponse<LocationResponse>>(
      `/warehouses/${warehouseId}/locations/${locationId}`,
      toLocationPayload(data, 'update')
    );
    return normalizeLocation(unwrap(response.data));
  },

  async deleteLocation(warehouseId: number, locationId: number): Promise<void> {
    await axiosClient.delete(`/warehouses/${warehouseId}/locations/${locationId}`);
  },
};
