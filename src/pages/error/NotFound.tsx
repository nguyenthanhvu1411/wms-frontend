import { FileQuestion, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="card max-w-md w-full p-8 text-center flex flex-col items-center">
        <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-6">
          <FileQuestion size={40} />
        </div>
        <h1 className="text-3xl font-bold text-slate-800 mb-2">404</h1>
        <h2 className="text-xl font-semibold text-slate-700 mb-4">Không Tìm Thấy Trang</h2>
        <p className="text-slate-500 mb-8">
          Đường dẫn bạn truy cập không tồn tại hoặc đã bị xóa khỏi hệ thống.
        </p>
        
        <Button 
          variant="primary" 
          leftIcon={<Home size={18} />} 
          onClick={() => navigate('/dashboard')}
          className="w-full"
        >
          Quay về Trang chủ
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
