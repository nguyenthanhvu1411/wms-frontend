import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="card max-w-md w-full p-8 text-center flex flex-col items-center">
        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6">
          <ShieldAlert size={40} />
        </div>
        <h1 className="text-3xl font-bold text-slate-800 mb-2">403</h1>
        <h2 className="text-xl font-semibold text-slate-700 mb-4">Không Có Quyền Truy Cập</h2>
        <p className="text-slate-500 mb-8">
          Xin lỗi, tài khoản của bạn không được cấp quyền để truy cập tính năng này.
          Vui lòng liên hệ Quản trị viên hệ thống (Admin) nếu bạn cần hỗ trợ.
        </p>
        
        <Button 
          variant="primary" 
          leftIcon={<ArrowLeft size={18} />} 
          onClick={() => navigate('/dashboard')}
          className="w-full"
        >
          Quay về Dashboard
        </Button>
      </div>
    </div>
  );
};

export default Unauthorized;
