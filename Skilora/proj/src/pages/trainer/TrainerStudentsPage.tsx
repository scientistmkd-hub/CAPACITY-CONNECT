import React, { useState } from 'react';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';

export const TrainerStudentsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset } = useAppData();
  const [selectedCourseId, setSelectedCourseId] = useState('All');

  if (!currentUser) return null;

  const myCourses = dataset.courses.filter((c) => c.trainerId === currentUser.id);
  const myCourseIds = new Set(myCourses.map((c) => c.id));
  const enrollments = dataset.enrollments
    .filter((e) => myCourseIds.has(e.courseId))
    .filter((e) => (selectedCourseId === 'All' ? true : e.courseId === selectedCourseId));

  return (
    <DashboardShell title="Enrolled Students" subtitle="Monitor learner progress and quiz readiness across your courses">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <select
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
          className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
        >
          <option value="All">All My Courses</option>
          {myCourses.map((c) => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </select>
        <p className="text-xs text-slate-500 tabular-nums">{enrollments.length} active enrollments</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Student</th>
                <th className="py-3 px-4 font-semibold">Institution</th>
                <th className="py-3 px-4 font-semibold">Course</th>
                <th className="py-3 px-4 font-semibold">Progress</th>
                <th className="py-3 px-4 font-semibold text-right">Best Quiz</th>
                <th className="py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {enrollments.map((enr) => {
                const student = dataset.users.find((u) => u.id === enr.traineeId);
                const course = myCourses.find((c) => c.id === enr.courseId);
                const bestResult = dataset.results
                  .filter((r) => r.traineeId === enr.traineeId && r.courseId === enr.courseId)
                  .sort((a, b) => b.scorePercent - a.scorePercent)[0];

                return (
                  <tr key={enr.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{student?.fullName || enr.traineeId}</p>
                      <p className="text-xs text-slate-500">{student?.email}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{student?.institution}</td>
                    <td className="py-3 px-4 text-slate-700">{course?.title}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#2563EB]"
                            style={{ width: `${enr.progressPercent}%` }}
                          />
                        </div>
                        <span className="font-mono-tabular text-xs">{enr.progressPercent}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular text-xs font-semibold">
                      {bestResult ? `${bestResult.scorePercent}%` : '—'}
                    </td>
                    <td className={`py-3 px-4 text-xs font-semibold capitalize ${enr.status === 'completed' ? 'text-emerald-700' : 'text-[#2563EB]'}`}>
                      {enr.status}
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
