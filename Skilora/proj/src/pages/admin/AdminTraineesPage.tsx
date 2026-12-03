import React from 'react';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAppData } from '../../context/AppDataContext';

export const AdminTraineesPage: React.FC = () => {
  const { dataset } = useAppData();
  const trainees = dataset.users.filter((u) => u.role === 'trainee');

  return (
    <DashboardShell title="Trainee Directory" subtitle="Monitor trainee enrollments, skills, and completions">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Trainee</th>
                <th className="py-3 px-4 font-semibold">Institution & Dept</th>
                <th className="py-3 px-4 font-semibold text-right">Enrolled</th>
                <th className="py-3 px-4 font-semibold text-right">Completed</th>
                <th className="py-3 px-4 font-semibold">Top Mapped Skills</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {trainees.map((t) => {
                const enrs = dataset.enrollments.filter((e) => e.traineeId === t.id);
                const comp = enrs.filter((e) => e.status === 'completed').length;
                const skills = dataset.skills.filter((s) => s.userId === t.id);
                return (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{t.fullName}</p>
                      <p className="text-xs text-slate-500">{t.email}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {t.institution} · {t.department}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular">{enrs.length}</td>
                    <td className="py-3 px-4 text-right font-mono-tabular text-emerald-700 font-semibold">
                      {comp}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {skills.length > 0
                        ? skills.map((s) => `${s.name} (${s.proficiency}%)`).join(', ')
                        : 'Not mapped yet'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
};
