import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Target } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import { analyzeSkillGaps } from '../../services/matchingService';
import type { CourseCategory } from '../../types';

const ROLE_BENCHMARKS: Record<
  string,
  Array<{ name: string; requiredLevel: number; category: CourseCategory }>
> = {
  'My Personal Skill Targets': [],
  'Full-Stack Web Developer': [
    { name: 'HTML', requiredLevel: 85, category: 'Web Development' },
    { name: 'CSS', requiredLevel: 80, category: 'Web Development' },
    { name: 'JavaScript', requiredLevel: 80, category: 'Web Development' },
    { name: 'Python', requiredLevel: 65, category: 'Programming' },
    { name: 'Communication', requiredLevel: 75, category: 'Communication Skills' },
  ],
  'AI & Data Science Engineer': [
    { name: 'Python', requiredLevel: 90, category: 'Programming' },
    { name: 'Machine Learning', requiredLevel: 80, category: 'Artificial Intelligence' },
    { name: 'Data Science', requiredLevel: 80, category: 'Data Science' },
    { name: 'Communication', requiredLevel: 75, category: 'Communication Skills' },
  ],
  'Cybersecurity Analyst': [
    { name: 'Cybersecurity', requiredLevel: 85, category: 'Cybersecurity' },
    { name: 'Python', requiredLevel: 70, category: 'Programming' },
    { name: 'Communication', requiredLevel: 80, category: 'Communication Skills' },
  ],
};

export const SkillGapAnalysisPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, enrollInCourse } = useAppData();
  const { showToast } = useToast();
  const [selectedBenchmark, setSelectedBenchmark] = useState<string>('My Personal Skill Targets');

  if (!currentUser) return null;

  const mySkills = dataset.skills.filter((s) => s.userId === currentUser.id);
  const approvedCourses = dataset.courses.filter((c) => c.status === 'approved');
  const myEnrollments = dataset.enrollments.filter((e) => e.traineeId === currentUser.id);

  const gaps = useMemo(() => {
    const customReqs =
      selectedBenchmark === 'My Personal Skill Targets'
        ? undefined
        : ROLE_BENCHMARKS[selectedBenchmark];
    return analyzeSkillGaps(mySkills, approvedCourses, customReqs);
  }, [mySkills, approvedCourses, selectedBenchmark]);

  const chartData = gaps.map((g) => ({
    skill: g.skillName,
    Current: g.currentLevel,
    Required: g.requiredLevel,
    Gap: g.gap,
  }));

  const highGapCount = gaps.filter((g) => g.priority === 'High').length;
  const averageReadiness =
    gaps.length > 0
      ? Math.round(
          gaps.reduce(
            (acc, g) => acc + Math.min(100, Math.round((g.currentLevel / Math.max(1, g.requiredLevel)) * 100)),
            0
          ) / gaps.length
        )
      : 100;

  return (
    <DashboardShell
      title="Skill Gap Analysis"
      subtitle="Identify competency gaps against target benchmarks and enroll in recommended courses"
    >
      {/* Top Benchmark Selector + Summary */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#2563EB]">Target Role Benchmark</p>
          <p className="text-sm text-slate-600 mt-0.5">
            Compare your current profile against personal targets or industry role tracks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedBenchmark}
            onChange={(e) => setSelectedBenchmark(e.target.value)}
            className="px-3.5 py-2 text-sm font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#2563EB]"
          >
            {Object.keys(ROLE_BENCHMARKS).map((roleName) => (
              <option key={roleName} value={roleName}>{roleName}</option>
            ))}
          </select>
          <Link
            to="/dashboard/trainer-match"
            className="px-4 py-2 text-xs font-semibold text-white bg-[#14213D] hover:bg-slate-800 rounded-lg"
          >
            Match Trainers to My Gaps
          </Link>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Benchmark Readiness</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#14213D] mt-1">
            {averageReadiness}%
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">High-Priority Skill Gaps</p>
          <p className="font-mono-tabular text-2xl font-bold text-rose-700 mt-1">
            {highGapCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Competencies Evaluated</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#2563EB] mt-1">
            {gaps.length}
          </p>
        </div>
      </div>

      {/* Comparison Chart */}
      <div className="mt-6 bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-display text-base font-bold text-[#14213D]">
          Required vs Current Skill Proficiency
        </h2>
        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="skill" tick={{ fontSize: 12, fill: '#334155' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#334155' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Current" fill="#2563EB" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Required" fill="#14213D" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Gap" fill="#F59E0B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Gap Breakdown + Course Recommendations */}
      <div className="mt-6 space-y-4">
        {gaps.map((item) => (
          <div key={item.skillName} className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-500">{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-semibold ${
                      item.priority === 'High'
                        ? 'text-rose-700'
                        : item.priority === 'Medium'
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {item.priority === 'On Track' ? 'On Track' : `${item.priority} Priority Gap`}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#14213D] mt-1">
                  {item.skillName}
                </h3>
              </div>

              <div className="flex items-center gap-6 text-sm tabular-nums">
                <div>
                  <p className="text-xs text-slate-500">Current</p>
                  <p className="font-mono-tabular font-bold text-slate-900">{item.currentLevel}%</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Required</p>
                  <p className="font-mono-tabular font-bold text-[#14213D]">{item.requiredLevel}%</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Skill Gap</p>
                  <p className={`font-mono-tabular font-bold ${item.gap > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                    {item.gap}%
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-3 w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#2563EB]"
                style={{ width: `${Math.min(100, item.currentLevel)}%` }}
              />
            </div>

            {item.gap > 0 && item.recommendedCourses.length > 0 && (
              <div className="mt-5 pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-700 mb-3">
                  Recommended Training Courses to Close This {item.gap}% Gap
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {item.recommendedCourses.map((course) => {
                    const isEnrolled = myEnrollments.some((e) => e.courseId === course.id);
                    return (
                      <div
                        key={course.id}
                        className="p-3.5 rounded-lg border border-slate-200 bg-[#F8FAFC] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <Link
                            to={`/courses/${course.id}`}
                            className="text-sm font-semibold text-slate-900 hover:text-[#2563EB] truncate block"
                          >
                            {course.title}
                          </Link>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {course.trainerName} · {course.difficulty} · {course.durationHours}h
                          </p>
                        </div>

                        {isEnrolled ? (
                          <Link
                            to={`/courses/${course.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Enrolled
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              enrollInCourse(course.id, currentUser.id);
                              showToast('Enrolled', `Added ${course.title} to My Learning.`);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg shrink-0 cursor-pointer"
                          >
                            Enroll
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {item.gap === 0 && (
              <p className="mt-3 text-xs text-emerald-700 font-medium flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5" />
                Target proficiency achieved. Keep validating via module assessments.
              </p>
            )}
          </div>
        ))}
      </div>
    </DashboardShell>
  );
};
