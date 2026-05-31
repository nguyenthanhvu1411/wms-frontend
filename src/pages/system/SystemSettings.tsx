import { useState } from 'react';
import { Save, Server, Shield, Bell, Database } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';

const SystemSettings = () => {
  const [activeTab, setActiveTab] = useState<'general' | 'security' | 'notifications' | 'database'>('general');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    toast.error('Backend chưa cung cấp API lưu cấu hình hệ thống.');
    setIsSaving(false);
  };

  return (
    <div>
      <PageHeader title="Cấu hình Hệ thống (System Settings)" description="Quản lý các tham số cốt lõi của hệ thống WMS." />

      <div className="grid grid-cols-12 gap-6">
        {/* Sidebar */}
        <div className="col-span-3">
          <div className="card p-2 space-y-1">
            <button onClick={() => setActiveTab('general')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'general' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>
              <Server size={18} /> Cấu hình chung
            </button>
            <button onClick={() => setActiveTab('security')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'security' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>
              <Shield size={18} /> Bảo mật & Phân quyền
            </button>
            <button onClick={() => setActiveTab('notifications')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'notifications' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>
              <Bell size={18} /> Thông báo & Email
            </button>
            <button onClick={() => setActiveTab('database')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'database' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>
              <Database size={18} /> Dữ liệu & Backup
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="col-span-9">
          <div className="card p-6">
            {activeTab === 'general' && (
              <div className="space-y-6 max-w-2xl">
                <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Cấu hình chung (General)</h3>
                <div className="space-y-4">
                  <Input label="Tên công ty / Tổ chức" defaultValue="Công ty Cổ phần Logix VN" />
                  <Input label="Tiền tố mã đơn hàng (PO Prefix)" defaultValue="PO-" />
                  <Input label="Tiền tố mã xuất hàng (SO Prefix)" defaultValue="SO-" />
                  <Select label="Múi giờ hệ thống" options={[{value:'Asia/Ho_Chi_Minh',label:'(GMT+07:00) Asia/Ho_Chi_Minh'},{value:'UTC',label:'UTC'}]} defaultValue="Asia/Ho_Chi_Minh" />
                  <Select label="Ngôn ngữ mặc định" options={[{value:'vi',label:'Tiếng Việt'},{value:'en',label:'English'}]} defaultValue="vi" />
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6 max-w-2xl">
                <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Bảo mật (Security)</h3>
                <div className="space-y-4">
                  <Input label="Thời gian Timeout Session (phút)" type="number" defaultValue="60" />
                  <Select label="Chính sách mật khẩu" options={[{value:'strict',label:'Nghiêm ngặt (Tối thiểu 8 ký tự, chữ hoa, số, ký tự đặc biệt)'},{value:'medium',label:'Trung bình (Tối thiểu 6 ký tự)'}]} defaultValue="strict" />
                  <div className="flex items-center gap-3 pt-2">
                    <input type="checkbox" id="2fa" className="w-4 h-4 rounded text-blue-600" defaultChecked />
                    <label htmlFor="2fa" className="text-sm font-medium text-slate-700">Bắt buộc xác thực 2 bước (2FA) cho tất cả tài khoản Admin</label>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-6 max-w-2xl">
                <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Thông báo & Email (SMTP)</h3>
                <div className="space-y-4">
                  <Input label="SMTP Server" defaultValue="smtp.sendgrid.net" />
                  <Input label="SMTP Port" defaultValue="587" />
                  <Input label="Email người gửi (Sender)" defaultValue="no-reply@wms.com" />
                  <Input label="SMTP Username" defaultValue="apikey" />
                  <Input label="SMTP Password" type="password" defaultValue="********" />
                  <Button variant="outline" size="sm">Gửi email test</Button>
                </div>
              </div>
            )}

            {activeTab === 'database' && (
              <div className="space-y-6 max-w-2xl">
                <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Sao lưu Dữ liệu (Backup)</h3>
                <div className="space-y-4">
                  <Select label="Tần suất sao lưu tự động" options={[{value:'daily',label:'Hàng ngày lúc 00:00'},{value:'weekly',label:'Hàng tuần'}]} defaultValue="daily" />
                  <Input label="Thời gian lưu trữ bản sao lưu (Ngày)" type="number" defaultValue="30" />
                  <div className="pt-4 border-t border-slate-100 flex gap-3">
                    <Button variant="outline" leftIcon={<Database size={16}/>}>Tạo bản sao lưu thủ công (Manual Backup)</Button>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-slate-200 flex justify-end">
              <Button leftIcon={<Save size={16}/>} onClick={handleSave} isLoading={isSaving}>Lưu cấu hình</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemSettings;
