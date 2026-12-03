import React from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';

export const TrainerPerformancePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset } = useAppData();

  if (!currentUser) return null;

  const myCourses = dataset.courses.filter((c) => c.trainerId === currentUser.id);
  const myCourseIds = new Set(myCourses.map((c) => c.id));
  const myResults = dataset.results.filter((r) => myCourseIds.has(r.courseId));
  const myFeedback = dataset.feedback.filter((f) => myCourseIds.has(f.courseId));

  const quizAnalytics = dataset.quizzes
    .filter((q) => myCourseIds.has(q.courseId))
    .map((q) => {
      const attempts = myResults.filter((r) => r.quizId === q.id);
      const avg =
        attempts.length > 0
          ? Math.round(attempts.reduce((acc, a) => acc + a.scorePercent, 0) / attempts.length)
          : 0;
      const passRate =
        attempts.length > 0
          ? Math.round((attempts.filter((a) => a.passed).length / attempts.length) * 100)
          : 0;
      return {
        quiz: q.title.length > 20 ? `${q.title.slice(0, 20)}...` : q.title,
        AvgScore: avg,
        PassRate: passRate,
      };
    });

  return (
    <DashboardShell
      title="Student Performance Analytics"
      subtitle="Quiz pass rates, score distributions, and learner course feedback"
    >
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-display text-base font-bold text-[#14213D]">
          Assessment Average Score vs Pass Rate (%)
        </h2>
        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={quizAnalytics} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="quiz" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip />
              <Bar dataKey="AvgScore" name="Avg Score %" fill="#2563EB" radius={[4, 4, 0, 0]} />
              <Bar dataKey="PassRate" name="Pass Rate %" fill="#16A34A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6 bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-display text-base font-bold text-[#14213D]">
          Learner Course Feedback ({myFeedback.length})
        </h2>
        <div className="mt-4 divide-y divide-slate-100">
          {myFeedback.map((fb) => {
            const c = myCourses.find((course) => course.id === fb.courseId);
            return (
              <div key={fb.id} className="py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-900">
                    {fb.traineeName} · {c?.title}
                  </span>
                  <span className="tabular-nums">
                    Course {fb.courseRating}/5 · Trainer {fb.trainerRating}/5 · {fb.createdAt}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-1">{fb.suggestions}</p>
              </div>
            );
          })}
          {myFeedback.length === 0 && (
            <p className="py-6 text-sm text-slate-500">No learner feedback submitted yet.</p>
          )}
        </div>
      </div>
    </DashboardShell>
  );
};
