import { Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Navigate } from 'react-router-dom';

const AuthLayout = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <Outlet />
    </div>
  );
};

export default AuthLayout;
