export const APP_NAME = 'WMS Admin';
export const API_TIMEOUT = 30000;

export const WAREHOUSE_TYPES = [
  { value: 'Standard', label: 'Kho thường' },
  { value: 'ColdStorage', label: 'Kho lạnh' },
  { value: 'Hazardous', label: 'Kho hàng nguy hiểm' },
  { value: 'Bonded', label: 'Kho ngoại quan' },
  { value: 'Transit', label: 'Kho trung chuyển' },
];

export const LOCATION_TYPES = [
  { value: 'Rack', label: 'Kệ hàng' },
  { value: 'Bin', label: 'Ngăn' },
  { value: 'Floor', label: 'Sàn' },
  { value: 'Staging', label: 'Khu tập kết' },
  { value: 'Receiving', label: 'Khu nhận hàng' },
  { value: 'Shipping', label: 'Khu giao hàng' },
];

export const ADJUSTMENT_TYPES = [
  { value: 'Increase', label: 'Tăng tồn kho' },
  { value: 'Decrease', label: 'Giảm tồn kho' },
  { value: 'Correction', label: 'Điều chỉnh' },
  { value: 'DamagedGoods', label: 'Hàng hư hỏng' },
  { value: 'ReturnToSupplier', label: 'Trả nhà cung cấp' },
];

export const TRANSACTION_TYPES = [
  { value: 'GoodsReceipt', label: 'Nhập kho' },
  { value: 'GoodsIssue', label: 'Xuất kho' },
  { value: 'Transfer', label: 'Chuyển kho' },
  { value: 'Adjustment', label: 'Điều chỉnh' },
  { value: 'CycleCount', label: 'Kiểm kê' },
  { value: 'Return', label: 'Trả hàng' },
];

export const CURRENCIES = [
  { value: 'VND', label: 'VND - Việt Nam Đồng' },
  { value: 'USD', label: 'USD - Đô la Mỹ' },
  { value: 'EUR', label: 'EUR - Euro' },
];

export const RATING_OPTIONS = [
  { value: 5, label: '⭐⭐⭐⭐⭐ Xuất sắc' },
  { value: 4, label: '⭐⭐⭐⭐ Tốt' },
  { value: 3, label: '⭐⭐⭐ Trung bình' },
  { value: 2, label: '⭐⭐ Kém' },
  { value: 1, label: '⭐ Rất kém' },
];

export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
export const DEFAULT_PAGE_SIZE = 20;

export const IMPORT_ACCEPT = '.xlsx,.xls,.csv';

export const NOTIFICATION_TYPES = {
  LowStock: 'Tồn kho thấp',
  ExpirySoon: 'Sắp hết hạn',
  POApprovalRequired: 'PO chờ duyệt',
  SOApprovalRequired: 'SO chờ duyệt',
  TransferApprovalRequired: 'Chuyển kho chờ duyệt',
  System: 'Hệ thống',
};
