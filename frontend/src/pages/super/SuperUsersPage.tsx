import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { ShieldCheck, User, Search, Ban, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface UserDoc {
  id: string;
  name: string;
  email: string;
  role: string;
  disabled?: boolean;
  phone?: string;
}

export const SuperUsersPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  const { data: users = [], isLoading } = useQuery<UserDoc[]>({
    queryKey: ['super-users'],
    queryFn: async () => {
      const res = await apiClient.get('/super/users');
      return res.data;
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, disabled }: { id: string; disabled: boolean }) => {
      const res = await apiClient.patch(`/super/users/${id}`, { disabled });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['super-users'] });
      toast.success(`User ${data.email} status updated.`);
    },
    onError: () => {
      toast.error('Failed to update user status.');
    },
  });

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
          <ShieldCheck className="w-7 h-7 text-primary" />
          <span>User Directory & RBAC Security</span>
        </h1>
        <p className="text-xs sm:text-sm text-muted mt-1">
          Role-Based Access Control directory across all platform accounts (Patients, Doctors, Admins).
        </p>
      </div>

      <div className="flex items-center gap-2 max-w-md bg-white px-3.5 py-2 rounded-xl border border-slate-200">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by name, email, or role..."
          className="w-full text-xs outline-none bg-transparent"
        />
      </div>

      <div className="bg-white rounded-3xl border border-teal-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="p-4">User</th>
                <th className="p-4">Role</th>
                <th className="p-4">Contact</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="p-4">
                    <div className="font-bold text-ink">{u.name}</div>
                    <div className="text-[11px] text-muted">{u.email}</div>
                  </td>
                  <td className="p-4">
                    <span className="capitalize px-2.5 py-1 rounded-md text-[10px] font-bold bg-primary-tint text-primary-deep">
                      {u.role.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-4 text-muted">{u.phone || 'N/A'}</td>
                  <td className="p-4">
                    {u.disabled ? (
                      <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">
                        Disabled
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                        Active
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => toggleMutation.mutate({ id: u.id, disabled: !u.disabled })}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                        u.disabled
                          ? 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                          : 'border-red-200 text-red-700 hover:bg-red-50'
                      }`}
                    >
                      {u.disabled ? 'Enable Account' : 'Disable Account'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
