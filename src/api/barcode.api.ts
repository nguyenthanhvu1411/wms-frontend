import axiosClient from './axiosClient';

export interface BarcodeLookupRequest {
  barcodeValue: string;
  deviceInfo?: string;
}

export interface BarcodeLookupResponse {
  found: boolean;
  productId: number | null;
  sku: string | null;
  productName: string | null;
  qtyAvailable: number | null;
  unitPrice: number | null;
  primaryLocationCode: string | null;
  uomCode: string | null;
  locationId: number | null;
  locationCode: string | null;
  locationType: string | null;
  errorMessage: string | null;
}

export const barcodeApi = {
  async lookup(barcodeValue: string): Promise<BarcodeLookupResponse> {
    const response = await axiosClient.post<BarcodeLookupResponse>(
      '/barcode/lookup',
      { barcodeValue, deviceInfo: navigator.userAgent },
      { validateStatus: (status) => status < 500 }
    );

    return response.data;
  },
};
