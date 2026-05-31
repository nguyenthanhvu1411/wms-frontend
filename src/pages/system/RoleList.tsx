import { PageHeader } from '../../components/ui/PageHeader';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';
import { ROLE_PERMISSIONS } from '../../utils/permissions';

const RoleList = () => {
  return (
    <div>
      <PageHeader
        title="Quản lý Vai trò (Roles & Permissions)"
        description="Ma trận phân quyền (RBAC) cho từng vai trò trong hệ thống WMS."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {Object.entries(ROLE_PERMISSIONS).map(([role, perms]) => (
          <div key={role} className="card p-6 flex flex-col h-full">
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 rounded-lg ${role === 'Admin' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                <ShieldAlert size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">{role}</h3>
                <p className="text-sm text-slate-500">{perms.length} Quyền được cấp</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto max-h-80 custom-scrollbar pr-2 space-y-2 mt-2">
              {perms.map(p => (
                <div key={p} className="flex items-center gap-2 text-sm text-slate-600 py-1 border-b border-slate-50 last:border-0">
                  <CheckCircle2 size={14} className="text-emerald-500" />
                  <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">{p}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RoleList;
