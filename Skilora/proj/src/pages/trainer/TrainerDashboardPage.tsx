import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Megaphone, PlusCircle } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';

export const TrainerDashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, publishAnnouncement } = useAppData();
  const { showToast } = useToast();

  const [annTitle, setAnnTitle] = useState('');
  const [annCourseId, setAnnCourseId] = useState('');
  const [annMsg, setAnnMsg] = useState('');

  if (!currentUser) return null;

  const myCourses = dataset.courses.filter((c) => c.trainerId === currentUser.id);
  const myCourseIds = new Set(myCourses.map((c) => c.id));
  const myEnrollments = dataset.enrollments.filter((e) => myCourseIds.has(e.courseId));
  const uniqueStudentIds = new Set(myEnrollments.map((e) => e.traineeId));
  const activeStudentIds = new Set(
    myEnrollments.filter((e) => e.status === 'ongoing').map((e) => e.traineeId)
  );
  const completedEnrollments = myEnrollments.filter((e) => e.status === 'completed').length;

  const myCourseResults = dataset.results.filter((r) => myCourseIds.has(r.courseId));
  const avgPerformance =
    myCourseResults.length > 0
      ? Math.round(
          myCourseResults.reduce((acc, r) => acc + r.scorePercent, 0) / myCourseResults.length
        )
      : 0;

  const chartData = myCourses.map((c) => {
    const cEnrollments = myEnrollments.filter((e) => e.courseId === c.id);
    const avgProgress =
      cEnrollments.length > 0
        ? Math.round(
            cEnrollments.reduce((acc, e) => acc + e.progressPercent, 0) / cEnrollments.length
          )
        : 0;
    return {
      name: c.title.length > 22 ? `${c.title.slice(0, 22)}...` : c.title,
      Students: cEnrollments.length,
      AvgProgress: avgProgress,
    };
  });

  const handlePublishAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annMsg.trim()) {
      showToast('Validation Error', 'Please enter a title and message.', 'error');
      return;
    }
    publishAnnouncement({
      title: annTitle.trim(),
      message: annMsg.trim(),
      authorId: currentUser.id,
      authorName: currentUser.fullName,
      authorRole: 'trainer',
      courseId: annCourseId || undefined,
      targetRole: 'trainee',
    });
    setAnnTitle('');
    setAnnMsg('');
    showToast('Announcement Published', 'Your announcement has been sent to trainees.');
  };

  return (
    <DashboardShell
      title="Trainer Dashboard"
      subtitle={`Instructor Workspace · ${currentUser.fullName}`}
    >
      {/* Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">My Courses</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#14213D] mt-1">
            {myCourses.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Total Students</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#2563EB] mt-1">
            {uniqueStudentIds.size}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Active Students</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#06B6D4] mt-1">
            {activeStudentIds.size}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Completions</p>
          <p className="font-mono-tabular text-2xl font-bold text-emerald-700 mt-1">
            {completedEnrollments}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 col-span-2 lg:col-span-1">
          <p className="text-xs text-slate-500">Avg Student Score</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#14213D] mt-1">
            {avgPerformance}%
          </p>
        </div>
      </div>

      {/* Chart & Announcement Publisher */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#14213D]">
                Course Enrollment & Completion Progress
              </h2>
              <p className="text-xs text-slate-500">Across your assigned courses</p>
            </div>
            <Link
              to="/trainer/create-course"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#2563EB] rounded-lg"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              New Course
            </Link>
          </div>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="AvgProgress" name="Avg Progress %" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Students" name="Enrolled Students" fill="#06B6D4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#2563EB]" />
            <h2 className="font-display text-base font-bold text-[#14213D]">
              Publish Course Announcement
            </h2>
          </div>

          <form onSubmit={handlePublishAnnouncement} className="mt-4 space-y-3">
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement title"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
            />
            <select
              value={annCourseId}
              onChange={(e) => setAnnCourseId(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="">All My Trainees</option>
              {myCourses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
            <textarea
              rows={3}
              required
              value={annMsg}
              onChange={(e) => setAnnMsg(e.target.value)}
              placeholder="Write schedule updates, live session links, or assessment reminders..."
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
            />
            <button
              type="submit"
              className="w-full py-2 text-xs font-semibold text-white bg-[#14213D] hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Publish Announcement
            </button>
          </form>
        </section>
      </div>

      {/* My Courses Quick Table */}
      <section className="mt-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#14213D]">My Managed Courses</h2>
          <Link to="/trainer/courses" className="text-xs font-semibold text-[#2563EB] hover:underline">
            Manage All
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Course Title</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Difficulty</th>
                <th className="py-3 px-4 font-semibold text-right">Students</th>
                <th className="py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myCourses.map((c) => {
                const count = myEnrollments.filter((e) => e.courseId === c.id).length;
                return (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-900">{c.title}</td>
                    <td className="py-3 px-4 text-slate-600">{c.category}</td>
                    <td className="py-3 px-4 text-slate-600">{c.difficulty}</td>
                    <td className="py-3 px-4 text-right font-mono-tabular">{count}</td>
                    <td className="py-3 px-4 capitalize text-xs font-semibold text-emerald-700">
                      {c.status}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </DashboardShell>
  );
};
