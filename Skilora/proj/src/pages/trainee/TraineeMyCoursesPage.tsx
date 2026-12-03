import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { DashboardShell } from '../../components/common/DashboardShell';
import { CourseCover } from '../../components/common/CourseCover';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';

export const TraineeMyCoursesPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset } = useAppData();
  const [tab, setTab] = useState<'all' | 'ongoing' | 'completed'>('all');

  if (!currentUser) return null;

  const myEnrollments = dataset.enrollments.filter((e) => e.traineeId === currentUser.id);
  const filtered = myEnrollments.filter((e) => (tab === 'all' ? true : e.status === tab));

  return (
    <DashboardShell title="My Courses" subtitle="Track lesson completion and continue your active courses">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(['all', 'ongoing', 'completed'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md capitalize cursor-pointer ${
                tab === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <Link
          to="/courses"
          className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg"
        >
          Browse More Courses
        </Link>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 bg-white border border-slate-200 rounded-xl p-12 text-center">
          <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="font-display text-base font-bold text-slate-900 mt-2">
            No courses in this view
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Enroll in courses from the catalog to begin tracking progress.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((enr) => {
            const course = dataset.courses.find((c) => c.id === enr.courseId);
            if (!course) return null;
            const totalLessons = dataset.lessons.filter((l) => l.courseId === course.id).length;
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
                  className="h-40 w-full"
                />
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs text-slate-500">
                      {course.category} · {course.trainerName}
                    </div>
                    <h2 className="font-display text-base font-bold text-slate-900 mt-1.5">
                      {course.title}
                    </h2>
                    <p className="text-xs text-slate-500 mt-2 tabular-nums">
                      {enr.completedLessonIds.length} of {totalLessons} lessons completed · Enrolled {enr.enrolledAt}
                    </p>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className={enr.status === 'completed' ? 'text-emerald-700 font-semibold' : 'text-[#2563EB] font-semibold'}>
                        {enr.status === 'completed' ? 'Completed' : 'In Progress'}
                      </span>
                      <span className="font-mono-tabular font-semibold">{enr.progressPercent}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${enr.status === 'completed' ? 'bg-emerald-600' : 'bg-[#2563EB]'}`}
                        style={{ width: `${enr.progressPercent}%` }}
                      />
                    </div>
                    <Link
                      to={`/courses/${course.id}`}
                      className="mt-4 w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 text-xs font-semibold text-white bg-[#14213D] hover:bg-slate-800 rounded-lg"
                    >
                      {enr.status === 'completed' ? 'Open Course' : 'Continue Learning'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
};
