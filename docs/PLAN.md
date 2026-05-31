# Kế hoạch triển khai 31 trang WMS Frontend (Orchestration Plan)

Mục tiêu: Hoàn thiện toàn bộ các module còn lại của hệ thống WMS với chuẩn UI/UX đã thống nhất (Sử dụng `DrawerPanel` cho thao tác chi tiết, `Modal` cho form cập nhật, DataTable chuẩn hóa với bộ lọc).

## Tình trạng hiện tại
Hệ thống đã hoàn thiện các trang cốt lõi:
- **Master Data**: Sản phẩm (ProductList), Kho (WarehouseList).
- **Inbound**: Đơn mua hàng (PurchaseOrderList), Phiếu nhập (InboundReceiptList).
- **Outbound**: Đơn bán hàng (SalesOrderList), Phiếu nhặt hàng (PickingOrderList).
- **Inventory**: Tồn kho tổng hợp (InventoryList).
- **System**: Người dùng (UserList), Vai trò (RoleList).

## Kế hoạch triển khai (4 Giai đoạn)

> [!NOTE]
> Để đảm bảo tiến độ và chất lượng, hệ thống sẽ được phát triển theo từng Phase. Mỗi Phase sẽ do các Agent chuyên biệt thực hiện song song (Frontend, Backend Mocking, Test Engineer).

### Phase 1: Mở rộng Master Data & Auth (Foundation)
Hoàn thiện dữ liệu nền tảng để các module khác có thể tham chiếu.
1. **Auth & Dashboard**
   - `ChangePassword.tsx`: Giao diện đổi mật khẩu.
   - Nâng cấp `Dashboard.tsx`: Thêm biểu đồ KPI, tồn kho, PO/SO trong ngày, cảnh báo tồn thấp.
2. **Master Data Bổ sung**
   - `CategoryList.tsx`: Quản lý danh mục.
   - `UnitOfMeasureList.tsx`: Đơn vị đo lường (UOM).
   - `VendorList.tsx`: Nhà cung cấp.
   - `LocationList.tsx`: Vị trí lưu trữ trong kho (Zones/Bins).

### Phase 2: Mở rộng Inventory & Transfer (Core)
Xử lý các nghiệp vụ nâng cao trong kho.
1. **Quản lý Tồn kho sâu (Inventory Deep Dive)**
   - `LocationInventory.tsx`: Tồn kho theo vị trí.
   - `LotInventory.tsx`: Tồn kho theo lô (Lot/Batch) & Hạn sử dụng (Expiry).
   - `InventoryAlerts.tsx`: Dashboard mini cảnh báo hết hàng/hết hạn.
2. **Chuyển kho (Transfer)**
   - `TransferOrderList.tsx`: Danh sách & tạo lệnh chuyển kho (tích hợp Chi tiết vào DrawerPanel).

### Phase 3: Kiểm kê & Quản trị Hệ thống (Operations & SysAdmin)
1. **Kiểm kê (Cycle Count)**
   - `CycleCountList.tsx`: Danh sách các phiên kiểm kê.
   - `CycleCountDetail.tsx`: Chi tiết phiên kiểm kê (nhập số lượng thực tế, tính toán chênh lệch Variance).
2. **Hệ thống (System)**
   - `AuditLog.tsx`: Lịch sử thao tác hệ thống.
   - `SystemSettings.tsx`: Cài đặt ngưỡng cảnh báo, Rule sinh mã (NumberSequence).

### Phase 4: Báo cáo & Thống kê (Reporting & Polish)
Xây dựng các báo cáo dữ liệu tổng hợp.
1. **Báo cáo (Reports)**
   - `InboundReport.tsx`: Báo cáo nhập kho.
   - `OutboundReport.tsx`: Báo cáo xuất kho.
   - `InventorySnapshotReport.tsx`: Chốt tồn kho.
   - `AgingReport.tsx`: Báo cáo tuổi hàng tồn kho (Hàng cũ).
   - `VendorPerformanceReport.tsx`: Báo cáo hiệu suất nhà cung cấp.

---

## Verification Plan
1. **Static Analysis**: Chạy `npm run lint` và `tsc` để đảm bảo không có lỗi React Hook, Memoize, hay Type.
2. **Security Audit**: Chạy `security_scan.py` trước khi hoàn tất Phase cuối.
3. **Routing**: Đảm bảo tất cả 31 modules được map vào `AppRoutes.tsx` với quyền (permissions) tương ứng.
