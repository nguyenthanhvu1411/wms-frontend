// Status badge configurations for all WMS modules
export const STATUS_MAPS: Record<string, Record<string, { label: string; className: string }>> = {
  // Common active/inactive
  active: {
    Active: { label: 'Hoạt động', className: 'bg-green-100 text-green-800' },
    Inactive: { label: 'Không hoạt động', className: 'bg-slate-100 text-slate-600' },
  },
  // Purchase Order / Sales Order status
  order: {
    Draft: { label: 'Nháp', className: 'bg-slate-100 text-slate-600' },
    Confirmed: { label: 'Đã xác nhận', className: 'bg-blue-100 text-blue-800' },
    PartialReceived: { label: 'Nhận một phần', className: 'bg-amber-100 text-amber-800' },
    FullyReceived: { label: 'Đã nhận đủ', className: 'bg-green-100 text-green-800' },
    Cancelled: { label: 'Đã hủy', className: 'bg-red-100 text-red-800' },
    Approved: { label: 'Đã duyệt', className: 'bg-indigo-100 text-indigo-800' },
    Processing: { label: 'Đang xử lý', className: 'bg-orange-100 text-orange-800' },
    Completed: { label: 'Hoàn thành', className: 'bg-green-100 text-green-800' },
    Closed: { label: 'Đã đóng', className: 'bg-slate-100 text-slate-600' },
  },
  // Inbound / GR status
  inbound: {
    Draft: { label: 'Nháp', className: 'bg-slate-100 text-slate-600' },
    Receiving: { label: 'Đang nhận hàng', className: 'bg-blue-100 text-blue-800' },
    Received: { label: 'Đã nhận', className: 'bg-cyan-100 text-cyan-800' },
    QCPassed: { label: 'QC: Đạt', className: 'bg-green-100 text-green-800' },
    QCFailed: { label: 'QC: Không đạt', className: 'bg-red-100 text-red-800' },
    Putaway: { label: 'Đang lưu kho', className: 'bg-amber-100 text-amber-800' },
    Completed: { label: 'Hoàn thành', className: 'bg-green-100 text-green-800' },
    Cancelled: { label: 'Đã hủy', className: 'bg-red-100 text-red-800' },
  },
  // Picking / Outbound status
  picking: {
    Created: { label: 'Mới tạo', className: 'bg-slate-100 text-slate-700' },
    Assigned: { label: 'Đã phân công', className: 'bg-blue-100 text-blue-800' },
    Picking: { label: 'Đang lấy hàng', className: 'bg-indigo-100 text-indigo-800' },
    Picked: { label: 'Đã lấy xong', className: 'bg-cyan-100 text-cyan-800' },
    Packing: { label: 'Đang đóng gói', className: 'bg-amber-100 text-amber-800' },
    ReadyToShip: { label: 'Sẵn sàng giao', className: 'bg-purple-100 text-purple-800' },
    Shipped: { label: 'Đã giao hàng', className: 'bg-orange-100 text-orange-800' },
    Delivered: { label: 'Đã nhận hàng', className: 'bg-green-100 text-green-800' },
    Cancelled: { label: 'Đã hủy', className: 'bg-red-100 text-red-800' },
  },
  // Transfer status
  transfer: {
    Created: { label: 'Mới tạo', className: 'bg-slate-100 text-slate-700' },
    Approved: { label: 'Đã duyệt', className: 'bg-blue-100 text-blue-800' },
    InTransit: { label: 'Đang vận chuyển', className: 'bg-amber-100 text-amber-800' },
    Completed: { label: 'Hoàn thành', className: 'bg-green-100 text-green-800' },
    Cancelled: { label: 'Đã hủy', className: 'bg-red-100 text-red-800' },
  },
  // Cycle Count status
  cycleCount: {
    Draft: { label: 'Nháp', className: 'bg-slate-100 text-slate-600' },
    InProgress: { label: 'Đang kiểm kê', className: 'bg-blue-100 text-blue-800' },
    Completed: { label: 'Hoàn thành', className: 'bg-amber-100 text-amber-800' },
    Approved: { label: 'Đã duyệt', className: 'bg-green-100 text-green-800' },
    Cancelled: { label: 'Đã hủy', className: 'bg-red-100 text-red-800' },
  },
  // QC status
  qc: {
    Pending: { label: 'Chờ kiểm tra', className: 'bg-slate-100 text-slate-600' },
    Passed: { label: 'Đạt', className: 'bg-green-100 text-green-800' },
    Failed: { label: 'Không đạt', className: 'bg-red-100 text-red-800' },
  },
  // Inventory alerts
  inventory: {
    LowStock: { label: 'Tồn kho thấp', className: 'bg-amber-100 text-amber-800' },
    ExpirySoon: { label: 'Sắp hết hạn', className: 'bg-orange-100 text-orange-800' },
    OutOfStock: { label: 'Hết hàng', className: 'bg-red-100 text-red-800' },
    Normal: { label: 'Bình thường', className: 'bg-green-100 text-green-800' },
  },
  // Warehouse location status
  location: {
    Available: { label: 'Còn trống', className: 'bg-green-100 text-green-800' },
    Occupied: { label: 'Đã có hàng', className: 'bg-blue-100 text-blue-800' },
    Reserved: { label: 'Đang giữ chỗ', className: 'bg-purple-100 text-purple-800' },
    Full: { label: 'Đã đầy', className: 'bg-red-100 text-red-800' },
    Inactive: { label: 'Không hoạt động', className: 'bg-slate-100 text-slate-600' },
  },
};

export const getStatusConfig = (status: string, module?: string) => {
  if (module && STATUS_MAPS[module]?.[status]) {
    return STATUS_MAPS[module][status];
  }
  // Search all modules
  for (const map of Object.values(STATUS_MAPS)) {
    if (map[status]) return map[status];
  }
  return { label: status, className: 'bg-slate-100 text-slate-600' };
};
