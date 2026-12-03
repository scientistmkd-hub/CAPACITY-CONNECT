import React, { useState } from 'react';
import { Download, Megaphone, RotateCcw } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { downloadCertificatePdf } from '../../utils/certificatePdf';
import { isFirebaseConfigured } from '../../config/firebase';

export const AdminEnrollmentsPage: React.FC = () => {
  const { dataset } = useAppData();
  return (
    <DashboardShell title="Platform Enrollments" subtitle="Monitor all active and completed trainee enrollments">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Trainee</th>
                <th className="py-3 px-4 font-semibold">Course</th>
                <th className="py-3 px-4 font-semibold">Enrolled On</th>
                <th className="py-3 px-4 font-semibold text-right">Progress</th>
                <th className="py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dataset.enrollments.map((enr) => {
                const trainee = dataset.users.find((u) => u.id === enr.traineeId);
                const course = dataset.courses.find((c) => c.id === enr.courseId);
                return (
                  <tr key={enr.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-slate-900">{trainee?.fullName || enr.traineeId}</td>
                    <td className="py-3 px-4 text-slate-700">{course?.title || enr.courseId}</td>
                    <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">{enr.enrolledAt}</td>
                    <td className="py-3 px-4 text-right font-mono-tabular font-semibold">{enr.progressPercent}%</td>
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

export const AdminAssessmentsPage: React.FC = () => {
  const { dataset } = useAppData();
  return (
    <DashboardShell title="Assessments Overview" subtitle="Monitor quizzes and trainee assessment submissions">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Trainee</th>
                <th className="py-3 px-4 font-semibold">Assessment</th>
                <th className="py-3 px-4 font-semibold">Submitted</th>
                <th className="py-3 px-4 font-semibold text-right">Score</th>
                <th className="py-3 px-4 font-semibold">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dataset.results.map((res) => {
                const trainee = dataset.users.find((u) => u.id === res.traineeId);
                const quiz = dataset.quizzes.find((q) => q.id === res.quizId);
                return (
                  <tr key={res.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-slate-900">{trainee?.fullName || res.traineeId}</td>
                    <td className="py-3 px-4 text-slate-700">{quiz?.title || res.quizId}</td>
                    <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">{res.submittedAt}</td>
                    <td className="py-3 px-4 text-right font-mono-tabular font-semibold">{res.scorePercent}%</td>
                    <td className={`py-3 px-4 text-xs font-semibold ${res.passed ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {res.passed ? 'Passed' : 'Failed'}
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

export const AdminCertificatesPage: React.FC = () => {
  const { dataset } = useAppData();
  return (
    <DashboardShell title="Issued Certificates" subtitle="Registry of all generated course completion certificates">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Certificate ID</th>
                <th className="py-3 px-4 font-semibold">Trainee</th>
                <th className="py-3 px-4 font-semibold">Course</th>
                <th className="py-3 px-4 font-semibold">Issued</th>
                <th className="py-3 px-4 font-semibold text-right">PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dataset.certificates.map((cert) => (
                <tr key={cert.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono-tabular text-xs font-semibold text-[#2563EB]">{cert.id}</td>
                  <td className="py-3 px-4 font-medium text-slate-900">{cert.traineeName}</td>
                  <td className="py-3 px-4 text-slate-700">{cert.courseTitle}</td>
                  <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">{cert.completionDate}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => downloadCertificatePdf(cert)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#14213D] hover:underline cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
};

export const AdminAnnouncementsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, publishAnnouncement } = useAppData();
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetRole, setTargetRole] = useState<'all' | 'trainee' | 'trainer'>('all');

  if (!currentUser) return null;

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    publishAnnouncement({
      title: title.trim(),
      message: message.trim(),
      authorId: currentUser.id,
      authorName: currentUser.fullName,
      authorRole: 'admin',
      targetRole,
    });
    setTitle('');
    setMessage('');
    showToast('Announcement Broadcast', 'Notification pushed to target users.');
  };

  return (
    <DashboardShell title="Announcements" subtitle="Broadcast updates to trainees, trainers, or the entire institution">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handlePublish} className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#2563EB]" />
            <h2 className="font-display text-base font-bold text-[#14213D]">Create Announcement</h2>
          </div>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Announcement title"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
          />
          <select
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value as 'all' | 'trainee' | 'trainer')}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">All Platform Users</option>
            <option value="trainee">Trainees Only</option>
            <option value="trainer">Trainers Only</option>
          </select>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Enter announcement details..."
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
          />
          <button
            type="submit"
            className="w-full py-2.5 text-sm font-semibold text-white bg-[#2563EB] rounded-lg cursor-pointer"
          >
            Publish & Notify Users
          </button>
        </form>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#14213D]">
            Published Announcements ({dataset.announcements.length})
          </h2>
          <div className="divide-y divide-slate-100">
            {dataset.announcements.map((a) => (
              <div key={a.id} className="py-3.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-[#2563EB] capitalize">Audience: {a.targetRole}</span>
                  <span className="tabular-nums">{a.createdAt}</span>
                </div>
                <p className="text-sm font-bold text-slate-900 mt-1">{a.title}</p>
                <p className="text-sm text-slate-600 mt-1">{a.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
};

export const AdminFeedbackPage: React.FC = () => {
  const { dataset } = useAppData();
  const avgCourseRating =
    dataset.feedback.length > 0
      ? (dataset.feedback.reduce((acc, f) => acc + f.courseRating, 0) / dataset.feedback.length).toFixed(1)
      : '0.0';
  const avgTrainerRating =
    dataset.feedback.length > 0
      ? (dataset.feedback.reduce((acc, f) => acc + f.trainerRating, 0) / dataset.feedback.length).toFixed(1)
      : '0.0';

  return (
    <DashboardShell title="Feedback Analytics" subtitle="Course quality, trainer ratings, and learner suggestions">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Total Reviews</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#14213D] mt-1">{dataset.feedback.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Avg Course Rating</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#2563EB] mt-1">{avgCourseRating} / 5.0</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Avg Trainer Rating</p>
          <p className="font-mono-tabular text-2xl font-bold text-emerald-700 mt-1">{avgTrainerRating} / 5.0</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {dataset.feedback.map((fb) => {
          const course = dataset.courses.find((c) => c.id === fb.courseId);
          return (
            <div key={fb.id} className="p-5">
              <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-500">
                <span className="font-semibold text-slate-900">
                  {fb.traineeName} · {course?.title}
                </span>
                <span className="tabular-nums">
                  Course {fb.courseRating}/5 · Trainer {fb.trainerRating}/5 · Quality {fb.courseQuality}/5 · {fb.createdAt}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-1.5">{fb.suggestions}</p>
            </div>
          );
        })}
      </div>
    </DashboardShell>
  );
};

export const AdminReportsPage: React.FC = () => {
  const { dataset } = useAppData();

  const skillDistMap = new Map<string, { skill: string; AvgProficiency: number; count: number; total: number }>();
  dataset.skills.forEach((sk) => {
    const cur = skillDistMap.get(sk.name) || { skill: sk.name, AvgProficiency: 0, count: 0, total: 0 };
    cur.count += 1;
    cur.total += sk.proficiency;
    cur.AvgProficiency = Math.round(cur.total / cur.count);
    skillDistMap.set(sk.name, cur);
  });
  const skillChart = Array.from(skillDistMap.values());

  const statusData = [
    { name: 'Completed', value: dataset.enrollments.filter((e) => e.status === 'completed').length },
    { name: 'Ongoing', value: dataset.enrollments.filter((e) => e.status === 'ongoing').length },
  ];
  const COLORS = ['#16A34A', '#2563EB'];

  return (
    <DashboardShell title="Reports & Analytics" subtitle="Skill distribution, completion breakdown, and training participation">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-bold text-[#14213D]">
            Average Skill Proficiency Across Trainees
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillChart} margin={{ top: 10, right: 12, left: -14, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="skill" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="AvgProficiency" name="Avg %" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-bold text-[#14213D]">
            Enrollment Completion Split
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} label>
                  {statusData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
};

export const AdminSettingsPage: React.FC = () => {
  const { resetAllDemoData } = useAppData();
  const { showToast } = useToast();

  return (
    <DashboardShell title="Platform Settings" subtitle="Integration status and data controls">
      <div className="max-w-2xl space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-[#14213D]">
            Database & Integration Mode
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong>Active Mode:</strong>{' '}
            {isFirebaseConfigured
              ? 'Firebase Production Configuration Detected'
              : 'Local storage (data is saved in this browser only)'}
          </p>
          <p className="text-xs text-slate-500 leading-relaxed">
            To connect live Firebase Authentication, Firestore, and Storage, set{' '}
            <code className="font-mono-tabular">VITE_FIREBASE_*</code> variables in your environment
            and deploy <code className="font-mono-tabular">firestore.rules</code>.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-[#14213D]">
            Reset Local Data
          </h2>
          <p className="text-sm text-slate-600">
            Restore the platform's local data to its initial state. All changes saved in this browser will be lost.
          </p>
          <button
            type="button"
            onClick={() => {
              resetAllDemoData();
              showToast('Local Data Reset', 'All locally stored records were restored to their initial state.');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#14213D] hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Local Data
          </button>
        </div>
      </div>
    </DashboardShell>
  );
};
