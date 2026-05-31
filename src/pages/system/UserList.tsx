import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import { Search, Shield, Trash2, UserCog } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Input } from '../../components/ui/Input';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { usersApi, type UserInfoDto } from '../../api/operations.api';

const UserList = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(20);

  const query = useQuery({
    queryKey: ['users', pageIndex, pageSize, searchTerm],
    queryFn: () => usersApi.list({ page: pageIndex + 1, pageSize, search: searchTerm || undefined }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => usersApi.delete(id),
    onSuccess: () => {
      toast.success('Đã xóa người dùng.');
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : 'Xóa người dùng thất bại.'),
  });

  const columns: ColumnDef<UserInfoDto>[] = [
    {
      accessorKey: 'username',
      header: 'Tên đăng nhập',
      cell: (info) => (
        <div className="flex items-center gap-2">
          <UserCog size={16} className="text-slate-400" />
          <span className="font-semibold text-slate-700">{info.getValue() as string}</span>
        </div>
      ),
    },
    { accessorKey: 'fullName', header: 'Họ & tên' },
    { accessorKey: 'email', header: 'Email' },
    {
      accessorKey: 'role',
      header: 'Vai trò',
      cell: (info) => (
        <div className="flex items-center gap-1.5">
          <Shield size={14} className={info.getValue() === 'Admin' ? 'text-red-500' : 'text-blue-500'} />
          <span className="font-medium">{info.getValue() as string}</span>
        </div>
      ),
    },
    { accessorKey: 'warehouseId', header: 'Kho phụ trách', cell: (info) => info.getValue() ? `Kho #${info.getValue()}` : 'Tất cả kho' },
    { accessorKey: 'isActive', header: 'Trạng thái', cell: (info) => <StatusBadge status={(info.getValue() as boolean) ? 'Active' : 'Inactive'} module="active" /> },
    {
      id: 'actions',
      header: 'Thao tác',
      cell: (info) => (
        <div className="flex items-center gap-2">
          <button className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors" title="Xóa" onClick={() => deleteMutation.mutate(info.row.original.id)}>
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Quản lý người dùng" description="Dữ liệu tài khoản lấy trực tiếp từ backend WMS." />
      <div className="card p-4 mb-6">
        <Input
          placeholder="Tìm theo username, tên, email..."
          leftIcon={<Search size={18} />}
          value={searchTerm}
          onChange={(event) => {
            setSearchTerm(event.target.value);
            setPageIndex(0);
          }}
          className="max-w-md"
        />
      </div>
      <DataTable
        columns={columns}
        data={query.data?.items || []}
        isLoading={query.isLoading}
        pageCount={query.data?.totalPages || 0}
        pageIndex={pageIndex}
        pageSize={pageSize}
        onPaginationChange={(pIndex, pSize) => {
          setPageIndex(pIndex);
          setPageSize(pSize);
        }}
        onRefresh={() => queryClient.invalidateQueries({ queryKey: ['users'] })}
      />
    </div>
  );
};

export default UserList;
