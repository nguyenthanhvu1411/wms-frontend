import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuthStore } from '../../store/authStore';

const schema = z.object({
  currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
  newPassword: z.string().min(8, 'Mật khẩu mới phải có ít nhất 8 ký tự'),
  confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu mới'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Mật khẩu xác nhận không khớp',
  path: ['confirmPassword'],
});

type FormType = z.infer<typeof schema>;

const ChangePassword = () => {
  const navigate = useNavigate();
  const [isSuccess, setIsSuccess] = useState(false);
  const changePassword = useAuthStore((state) => state.changePassword);

  const form = useForm<FormType>({
    resolver: zodResolver(schema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: FormType) => {
    try {
      await changePassword(data);
      setIsSuccess(true);
      toast.success('Đổi mật khẩu thành công!');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Đổi mật khẩu thất bại');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="bg-blue-600 px-6 py-8 text-center relative">
          <button onClick={() => navigate(-1)} className="absolute left-4 top-4 text-white/80 hover:text-white transition-colors">
            <ArrowLeft size={24} />
          </button>
          <div className="mx-auto w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm">
            <KeyRound size={32} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white">Đổi mật khẩu</h2>
          <p className="text-blue-100 mt-2 text-sm">Bảo mật tài khoản WMS của bạn</p>
        </div>

        <div className="p-6">
          {isSuccess ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldCheck size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Đổi mật khẩu thành công!</h3>
              <p className="text-slate-500 mb-6">Đang chuyển hướng về trang chủ...</p>
            </div>
          ) : (
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <Input
                label="Mật khẩu hiện tại"
                type="password"
                placeholder="Nhập mật khẩu cũ"
                required
                error={form.formState.errors.currentPassword?.message}
                {...form.register('currentPassword')}
              />
              <Input
                label="Mật khẩu mới"
                type="password"
                placeholder="Nhập mật khẩu mới tối thiểu 8 ký tự"
                required
                error={form.formState.errors.newPassword?.message}
                {...form.register('newPassword')}
              />
              <Input
                label="Xác nhận mật khẩu mới"
                type="password"
                placeholder="Nhập lại mật khẩu mới"
                required
                error={form.formState.errors.confirmPassword?.message}
                {...form.register('confirmPassword')}
              />

              <div className="pt-2">
                <Button type="submit" className="w-full" isLoading={form.formState.isSubmitting}>
                  Cập nhật mật khẩu
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
