import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, BookOpen, CheckCircle2, ClipboardCheck, Clock, Target } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DashboardShell } from '../../components/common/DashboardShell';
import { CourseCover } from '../../components/common/CourseCover';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { analyzeSkillGaps } from '../../services/matchingService';

export const TraineeDashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset } = useAppData();

  if (!currentUser) return null;

  const myEnrollments = dataset.enrollments.filter((e) => e.traineeId === currentUser.id);
  const completedCount = myEnrollments.filter((e) => e.status === 'completed').length;
  const ongoingCount = myEnrollments.filter((e) => e.status === 'ongoing').length;

  const myResults = dataset.results.filter((r) => r.traineeId === currentUser.id);
  const avgQuizScore =
    myResults.length > 0
      ? Math.round(myResults.reduce((acc, r) => acc + r.scorePercent, 0) / myResults.length)
      : 0;

  const mySkills = dataset.skills.filter((s) => s.userId === currentUser.id);
  const approvedCourses = dataset.courses.filter((c) => c.status === 'approved');

  const skillGaps = useMemo(
    () => analyzeSkillGaps(mySkills, approvedCourses),
    [mySkills, approvedCourses]
  );

  const enrolledCourseIds = new Set(myEnrollments.map((e) => e.courseId));
  const recommendedCourses = useMemo(() => {
    const gapSkillNames = skillGaps.filter((g) => g.gap > 0).map((g) => g.skillName.toLowerCase());
    const userInterests = currentUser.interests || [];

    return approvedCourses
      .filter((c) => !enrolledCourseIds.has(c.id))
      .sort((a, b) => {
        const aGapMatch = a.targetSkills.some((s) => gapSkillNames.includes(s.name.toLowerCase())) ? 2 : 0;
        const bGapMatch = b.targetSkills.some((s) => gapSkillNames.includes(s.name.toLowerCase())) ? 2 : 0;
        const aInt = userInterests.includes(a.category) ? 1 : 0;
        const bInt = userInterests.includes(b.category) ? 1 : 0;
        return bGapMatch + bInt - (aGapMatch + aInt);
      })
      .slice(0, 3);
  }, [approvedCourses, enrolledCourseIds, skillGaps, currentUser.interests]);

  const upcomingQuizzes = dataset.quizzes
    .filter((q) => enrolledCourseIds.has(q.courseId))
    .filter((q) => !myResults.some((r) => r.quizId === q.id && r.passed))
    .slice(0, 4);

  const recentNotifications = dataset.notifications
    .filter((n) => n.userId === currentUser.id || n.userId === 'all')
    .slice(0, 5);

  return (
    <DashboardShell
      title="Trainee Dashboard"
      subtitle={`Welcome back, ${currentUser.fullName} · ${currentUser.institution}`}
    >
      {/* Overview KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Enrolled Courses</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#14213D] mt-1">
            {myEnrollments.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Completed Courses</p>
          <p className="font-mono-tabular text-2xl font-bold text-emerald-700 mt-1">
            {completedCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Ongoing Courses</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#2563EB] mt-1">
            {ongoingCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-medium text-slate-500">Average Quiz Score</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#14213D] mt-1">
            {avgQuizScore}%
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 col-span-2 lg:col-span-1">
          <p className="text-xs font-medium text-slate-500">Skills Mapped</p>
          <p className="font-mono-tabular text-2xl font-bold text-[#06B6D4] mt-1">
            {mySkills.length}
          </p>
        </div>
      </div>

      {/* Section A: My Learning */}
      <section className="mt-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-bold text-[#14213D]">My Learning</h2>
          <Link to="/dashboard/my-courses" className="text-xs font-semibold text-[#2563EB] hover:underline">
            View all enrolled
          </Link>
        </div>

        {myEnrollments.length === 0 ? (
          <div className="mt-3 bg-white border border-slate-200 rounded-xl p-8 text-center">
            <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="font-display text-base font-bold text-slate-900 mt-2">
              You have not enrolled in any courses yet
            </p>
            <Link
              to="/courses"
              className="inline-block mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-lg"
            >
              Explore Catalog
            </Link>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {myEnrollments.slice(0, 3).map((enr) => {
              const course = dataset.courses.find((c) => c.id === enr.courseId);
              if (!course) return null;
              return (
                <div
                  key={enr.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                >
                  <CourseCover
                    title={course.title}
                    category={course.category}
                    thumbnailUrl={course.thumbnailUrl}
                    accentColor={course.accentColor}
                    className="h-36 w-full"
                  />
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>{course.trainerName}</span>
                        <span className="tabular-nums">Started {enr.enrolledAt}</span>
                      </div>
                      <h3 className="font-display text-sm font-bold text-slate-900 mt-1.5 line-clamp-2">
                        {course.title}
                      </h3>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className={enr.status === 'completed' ? 'text-emerald-700 font-semibold' : 'text-slate-600'}>
                          {enr.status === 'completed' ? 'Completed' : 'Ongoing'}
                        </span>
                        <span className="font-mono-tabular font-semibold text-slate-900">
                          {enr.progressPercent}%
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${enr.status === 'completed' ? 'bg-emerald-600' : 'bg-[#2563EB]'}`}
                          style={{ width: `${enr.progressPercent}%` }}
                        />
                      </div>
                      <Link
                        to={`/courses/${course.id}`}
                        className="mt-3 w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-white bg-[#14213D] hover:bg-slate-800 rounded-lg"
                      >
                        {enr.status === 'completed' ? 'Review Course' : 'Continue Learning'}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section C & D: Skills Chart + Upcoming Assessments */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#14213D]">
                My Skill Competency Profile
              </h2>
              <p className="text-xs text-slate-500">Current proficiency vs target benchmark</p>
            </div>
            <Link to="/dashboard/skill-gaps" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Open Skill Gap Analysis
            </Link>
          </div>

          {mySkills.length > 0 ? (
            <>
              <div className="mt-4 h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mySkills} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                    <Tooltip />
                    <Bar dataKey="proficiency" name="Current %" fill="#2563EB" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="targetLevel" name="Target %" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {mySkills.map((sk) => (
                  <div key={sk.id} className="text-xs">
                    <div className="flex justify-between font-medium text-slate-700">
                      <span>{sk.name} · {sk.levelLabel}</span>
                      <span className="font-mono-tabular">{sk.proficiency}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                      <div className="h-full bg-[#2563EB]" style={{ width: `${sk.proficiency}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="py-10 text-center">
              <Target className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm text-slate-600 mt-2">No skills added yet.</p>
              <Link
                to="/dashboard/skills"
                className="inline-block mt-3 text-xs font-semibold text-[#2563EB] hover:underline"
              >
                Add Skills to Profile
              </Link>
            </div>
          )}
        </section>

        <section className="lg:col-span-5 space-y-6">
          {/* Upcoming Assessments */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#14213D]">
                Upcoming Assessments
              </h2>
              <Link to="/dashboard/assessments" className="text-xs font-semibold text-[#2563EB] hover:underline">
                All Quizzes
              </Link>
            </div>
            <div className="mt-3 divide-y divide-slate-100">
              {upcomingQuizzes.map((q) => (
                <div key={q.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{q.title}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5 tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Due {q.dueDate} · {q.durationMinutes} min</span>
                    </p>
                  </div>
                  <Link
                    to="/dashboard/assessments"
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-[#2563EB] rounded-lg shrink-0"
                  >
                    Start
                  </Link>
                </div>
              ))}
              {upcomingQuizzes.length === 0 && (
                <div className="py-6 text-center text-xs text-slate-500">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
                  All enrolled course quizzes are up to date.
                </div>
              )}
            </div>
          </div>

          {/* Recent Activities */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="font-display text-base font-bold text-[#14213D]">Recent Activities</h2>
            <div className="mt-3 divide-y divide-slate-100">
              {recentNotifications.map((act) => (
                <div key={act.id} className="py-2.5">
                  <p className="text-xs font-semibold text-[#2563EB]">{act.type}</p>
                  <p className="text-sm font-medium text-slate-900 mt-0.5">{act.title}</p>
                  <p className="text-xs text-slate-500 tabular-nums">{act.createdAt}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Section B: Recommended Courses */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#14213D]">
              Recommended Courses For Your Skill Gaps
            </h2>
            <p className="text-xs text-slate-500">Matched from your skill gaps and learning interests</p>
          </div>
          <Link to="/courses" className="text-xs font-semibold text-[#2563EB] hover:underline">
            Explore all
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-5">
          {recommendedCourses.map((course) => (
            <Link
              key={course.id}
              to={`/courses/${course.id}`}
              className="bg-white border border-slate-200 rounded-xl p-5 hover:border-[#2563EB] transition-colors flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-medium text-[#2563EB]">
                  {course.category} · {course.difficulty}
                </p>
                <h3 className="font-display text-base font-bold text-slate-900 mt-1.5">
                  {course.title}
                </h3>
                <p className="text-xs text-slate-600 mt-2 line-clamp-2">{course.description}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>{course.trainerName}</span>
                <span className="tabular-nums">{course.durationHours}h</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </DashboardShell>
  );
};
