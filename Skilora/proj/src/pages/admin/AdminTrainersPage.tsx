import React from 'react';
import { Check, X } from 'lucide-react';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';

export const AdminTrainersPage: React.FC = () => {
  const { dataset, approveOrRejectTrainer } = useAppData();
  const { showToast } = useToast();

  return (
    <DashboardShell
      title="Trainer Management"
      subtitle="Review trainer applications, approve or reject accounts, and monitor courses"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {dataset.trainers.map((tp) => {
          const user = dataset.users.find((u) => u.id === tp.userId);
          if (!user) return null;
          const courseCount = dataset.courses.filter((c) => c.trainerId === user.id).length;

          return (
            <div key={tp.userId} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#14213D]">{user.fullName}</h2>
                  <p className="text-xs text-slate-500">
                    {user.email} · {user.institution}
                  </p>
                </div>
                <span
                  className={`text-xs font-bold capitalize ${
                    tp.approvalStatus === 'approved'
                      ? 'text-emerald-700'
                      : tp.approvalStatus === 'pending'
                        ? 'text-amber-700'
                        : 'text-rose-700'
                  }`}
                >
                  {tp.approvalStatus}
                </span>
              </div>

              <div className="text-xs text-slate-600 space-y-1">
                <p><strong>Headline:</strong> {tp.headline}</p>
                <p><strong>Expertise:</strong> {tp.expertise.join(', ')}</p>
                <p><strong>Specializations:</strong> {tp.specializations.join(', ')}</p>
                <p className="tabular-nums">
                  <strong>Experience:</strong> {tp.experienceYears} years · <strong>Courses:</strong> {courseCount}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                {tp.approvalStatus !== 'approved' && (
                  <button
                    type="button"
                    onClick={() => {
                      approveOrRejectTrainer(user.id, 'approved');
                      showToast('Trainer Approved', `${user.fullName} can now publish courses.`);
                    }}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Approve Trainer
                  </button>
                )}
                {tp.approvalStatus !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => {
                      approveOrRejectTrainer(user.id, 'rejected');
                      showToast('Trainer Rejected', `${user.fullName} application marked rejected.`, 'info');
                    }}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-rose-700 border border-rose-200 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Reject
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </DashboardShell>
  );
};
