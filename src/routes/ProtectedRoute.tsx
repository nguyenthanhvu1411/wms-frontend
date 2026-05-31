import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { hasPermission, type Permission } from '../utils/permissions';
import { getAccessToken } from '../utils/authStorage';

interface ProtectedRouteProps {
  requiredPermission?: Permission;
  children?: React.ReactNode;
}

const ProtectedRoute = ({ requiredPermission, children }: ProtectedRouteProps) => {
  const { isAuthenticated, user, loadMe, logout } = useAuthStore();
  const location = useLocation();
  const [isChecking, setIsChecking] = useState(Boolean(getAccessToken()));

  useEffect(() => {
    let mounted = true;

    const verifySession = async () => {
      if (!getAccessToken()) {
        if (mounted) setIsChecking(false);
        return;
      }

      try {
        await loadMe();
      } catch {
        await logout();
      } finally {
        if (mounted) setIsChecking(false);
      }
    };

    void verifySession();

    return () => {
      mounted = false;
    };
  }, [loadMe, logout]);

  if (isChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-slate-600">
        Đang xác thực phiên đăng nhập...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredPermission && !hasPermission(user, requiredPermission)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
