import { useForm as useHookForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Lock, Mail, Package } from 'lucide-react';
import { toast } from 'sonner';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { APP_NAME } from '../../utils/constants';

const loginSchema = z.object({
  email: z.string().min(1, 'Email là bắt buộc').email('Email không hợp lệ'),
  password: z.string().min(1, 'Mật khẩu là bắt buộc'),
  rememberMe: z.boolean().optional(),
});

type LoginForm = z.infer<typeof loginSchema>;

const Login = () => {
  const { login, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useHookForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      clearError();
      await login(data.email, data.password);
      toast.success('Đăng nhập thành công!');
      navigate(redirectTo, { replace: true });
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Đăng nhập thất bại');
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="card p-8 shadow-xl border-t-4 border-t-blue-600">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-4 text-blue-600">
            <Package size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">{APP_NAME}</h1>
          <p className="text-slate-500 mt-2">Hệ thống quản lý kho bãi Enterprise</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label="Email"
            placeholder="admin@wms.local"
            leftIcon={<Mail size={18} />}
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Mật khẩu"
            type="password"
            placeholder="Nhập mật khẩu"
            leftIcon={<Lock size={18} />}
            error={errors.password?.message}
            {...register('password')}
          />

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                {...register('rememberMe')}
              />
              <span className="text-sm text-slate-600">Ghi nhớ đăng nhập</span>
            </label>

            <a href="#" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              Quên mật khẩu?
            </a>
          </div>

          <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
            Đăng nhập
          </Button>
        </form>

        <div className="mt-8 text-center text-xs text-slate-400">
          <p>© 2026 {APP_NAME}. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
