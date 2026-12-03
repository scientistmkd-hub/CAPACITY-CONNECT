import React from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAppData } from '../../context/AppDataContext';

export const AdminDashboardPage: React.FC = () => {
  const { dataset } = useAppData();

  const totalUsers = dataset.users.length;
  const totalTrainees = dataset.users.filter((u) => u.role === 'trainee').length;
  const totalTrainers = dataset.users.filter((u) => u.role === 'trainer').length;
  const totalCourses = dataset.courses.length;
  const totalEnrollments = dataset.enrollments.length;
  const completedEnrollments = dataset.enrollments.filter((e) => e.status === 'completed').length;
  const completionRate =
    totalEnrollments > 0 ? Math.round((completedEnrollments / totalEnrollments) * 100) : 0;
  const avgAssessmentScore =
    dataset.results.length > 0
      ? Math.round(
          dataset.results.reduce((acc, r) => acc + r.scorePercent, 0) / dataset.results.length
        )
      : 0;

  const pendingTrainers = dataset.trainers.filter((t) => t.approvalStatus === 'pending');

  // Enrollments by Category computed directly from dataset
  const categoryStatsMap = new Map<string, { category: string; Enrollments: number; Courses: number }>();
  dataset.courses.forEach((course) => {
    const existing = categoryStatsMap.get(course.category) || {
      category: course.category.split(' ')[0],
      Enrollments: 0,
      Courses: 0,
    };
    const count = dataset.enrollments.filter((e) => e.courseId === course.id).length;
    existing.Courses += 1;
    existing.Enrollments += count;
    categoryStatsMap.set(course.category, existing);
  });
  const categoryChartData = Array.from(categoryStatsMap.values());

  return (
    <DashboardShell
      title="Administrator Dashboard"
      subtitle="Platform-wide oversight of users, trainers, courses, and assessment analytics"
    >
      {/* 7 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3.5">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Total Users</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#14213D] mt-1">{totalUsers}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Trainees</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#2563EB] mt-1">{totalTrainees}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Trainers</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#06B6D4] mt-1">{totalTrainers}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Courses</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#14213D] mt-1">{totalCourses}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Enrollments</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#2563EB] mt-1">{totalEnrollments}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Completion Rate</p>
          <p className="font-mono-tabular text-2xl font-bold text-emerald-700 mt-1">{completionRate}%</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 col-span-2 sm:col-span-1">
          <p className="text-xs text-slate-500">Avg Quiz Score</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#14213D] mt-1">{avgAssessmentScore}%</p>
        </div>
      </div>

      {/* Charts & Pending Actions */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-[#14213D]">
                Enrollments by Training Domain
              </h2>
              <p className="text-xs text-slate-500">Live aggregation across all active courses</p>
            </div>
            <Link to="/admin/reports" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Full Reports
            </Link>
          </div>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} margin={{ top: 10, right: 12, left: -14, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="Enrollments" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Courses" fill="#06B6D4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#14213D]">
                Pending Trainer Approvals
              </h2>
              <Link to="/admin/trainers" className="text-xs font-semibold text-[#2563EB] hover:underline">
                Review
              </Link>
            </div>
            <div className="mt-3 divide-y divide-slate-100">
              {pendingTrainers.map((pt) => {
                const u = dataset.users.find((usr) => usr.id === pt.userId);
                return (
                  <div key={pt.userId} className="py-3">
                    <p className="text-sm font-semibold text-slate-900">{u?.fullName}</p>
                    <p className="text-xs text-slate-500">
                      {u?.institution} · {pt.expertise.join(', ')}
                    </p>
                  </div>
                );
              })}
              {pendingTrainers.length === 0 && (
                <p className="py-4 text-xs text-slate-500">No pending trainer applications.</p>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#14213D]">
                Recent Announcements
              </h2>
              <Link to="/admin/announcements" className="text-xs font-semibold text-[#2563EB] hover:underline">
                Manage
              </Link>
            </div>
            <div className="mt-3 divide-y divide-slate-100">
              {dataset.announcements.slice(0, 3).map((a) => (
                <div key={a.id} className="py-2.5">
                  <p className="text-sm font-semibold text-slate-900">{a.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{a.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
};
