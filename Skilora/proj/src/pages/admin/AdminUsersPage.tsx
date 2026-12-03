import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import type { User } from '../../types';

export const AdminUsersPage: React.FC = () => {
  const { dataset, updateUser } = useAppData();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dataset.users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (q) {
        const hay = `${u.fullName} ${u.email} ${u.institution} ${u.department}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [dataset.users, query, roleFilter]);

  const toggleStatus = (user: User) => {
    const nextStatus = user.status === 'active' ? 'inactive' : 'active';
    updateUser(user.id, { status: nextStatus });
    showToast(
      'Account Status Updated',
      `${user.fullName} is now ${nextStatus}.`
    );
  };

  return (
    <DashboardShell title="User Management" subtitle="Search users, inspect profiles, and toggle account status">
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, or institution..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
        >
          <option value="all">All Roles</option>
          <option value="trainee">Trainees</option>
          <option value="trainer">Trainers</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">User</th>
                <th className="py-3 px-4 font-semibold">Role</th>
                <th className="py-3 px-4 font-semibold">Institution</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-900">{u.fullName}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="py-3 px-4 capitalize text-slate-700">{u.role}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">{u.institution}</td>
                  <td className="py-3 px-4 text-xs font-semibold capitalize">
                    <span
                      className={
                        u.status === 'active'
                          ? 'text-emerald-700'
                          : u.status === 'pending'
                            ? 'text-amber-700'
                            : 'text-rose-700'
                      }
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setSelectedUser(u)}
                      className="px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200 rounded hover:bg-slate-100 cursor-pointer"
                    >
                      Profile
                    </button>
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => toggleStatus(u)}
                        className="px-2.5 py-1 text-xs font-semibold text-[#2563EB] border border-slate-200 rounded hover:bg-slate-100 cursor-pointer"
                      >
                        {u.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-3">
            <h3 className="font-display text-lg font-bold text-[#14213D]">
              {selectedUser.fullName}
            </h3>
            <p className="text-xs text-slate-500 capitalize">
              {selectedUser.role} · {selectedUser.status}
            </p>
            <div className="text-sm text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
              <p><strong>Email:</strong> {selectedUser.email}</p>
              <p><strong>Phone:</strong> {selectedUser.phone}</p>
              <p><strong>Institution:</strong> {selectedUser.institution}</p>
              <p><strong>Department:</strong> {selectedUser.department}</p>
              <p><strong>Qualification:</strong> {selectedUser.qualification}</p>
              <p><strong>Joined:</strong> {selectedUser.createdAt}</p>
            </div>
            <div className="pt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#14213D] rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
