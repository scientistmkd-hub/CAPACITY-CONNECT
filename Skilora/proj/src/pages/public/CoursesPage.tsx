import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { PublicNavbar } from '../../components/common/PublicNavbar';
import { PublicFooter } from '../../components/common/PublicFooter';
import { CourseCover } from '../../components/common/CourseCover';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import type { CourseCategory, DifficultyLevel } from '../../types';

const CATEGORIES: CourseCategory[] = [
  'Programming',
  'Web Development',
  'Artificial Intelligence',
  'Data Science',
  'Cybersecurity',
  'Communication Skills',
  'Digital Skills',
  'Leadership',
  'Professional Development',
];

export const CoursesPage: React.FC = () => {
  const { dataset } = useAppData();
  const { currentUser } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedDuration, setSelectedDuration] = useState<string>('All');
  const [selectedTrainer, setSelectedTrainer] = useState<string>('All');

  const trainersList = useMemo(() => {
    const names = new Set(dataset.courses.map((c) => c.trainerName));
    return Array.from(names);
  }, [dataset.courses]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dataset.courses.filter((course) => {
      if (course.status !== 'approved' && currentUser?.role !== 'admin') return false;
      if (selectedCategory !== 'All' && course.category !== selectedCategory) return false;
      if (selectedDifficulty !== 'All' && course.difficulty !== selectedDifficulty) return false;
      if (selectedTrainer !== 'All' && course.trainerName !== selectedTrainer) return false;
      if (selectedDuration === 'short' && course.durationHours > 15) return false;
      if (selectedDuration === 'medium' && (course.durationHours <= 15 || course.durationHours > 25)) return false;
      if (selectedDuration === 'long' && course.durationHours <= 25) return false;
      if (q) {
        const hay = `${course.title} ${course.description} ${course.category} ${course.trainerName} ${course.targetSkills.map((s) => s.name).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [dataset.courses, currentUser?.role, searchQuery, selectedCategory, selectedDifficulty, selectedTrainer, selectedDuration]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedDifficulty('All');
    setSelectedDuration('All');
    setSelectedTrainer('All');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-[#14213D] tracking-tight">
              Training Course Catalog
            </h1>
            <p className="text-slate-600 mt-1">
              Search and filter courses by skill domain, difficulty, duration, or instructor.
            </p>
          </div>
          <p className="text-sm text-slate-500 tabular-nums">
            Showing {filteredCourses.length} course{filteredCourses.length === 1 ? '' : 's'}
          </p>
        </div>

        {/* Search & Filters */}
        <div className="mt-6 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses, skills, or trainers..."
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by category"
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                aria-label="Filter by difficulty"
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="All">All Levels</option>
                {(['Beginner', 'Intermediate', 'Advanced'] as DifficultyLevel[]).map((lvl) => (
                  <option key={lvl} value={lvl}>{lvl}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={selectedDuration}
                onChange={(e) => setSelectedDuration(e.target.value)}
                aria-label="Filter by duration"
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="All">Any Duration</option>
                <option value="short">Up to 15h</option>
                <option value="medium">16h – 25h</option>
                <option value="long">26h+</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <span>Trainer:</span>
              <select
                value={selectedTrainer}
                onChange={(e) => setSelectedTrainer(e.target.value)}
                className="text-xs font-medium text-slate-800 border border-slate-200 rounded px-2 py-1 bg-slate-50"
              >
                <option value="All">All Trainers</option>
                {trainersList.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </div>

            {(searchQuery || selectedCategory !== 'All' || selectedDifficulty !== 'All' || selectedDuration !== 'All' || selectedTrainer !== 'All') && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Course Grid */}
        {filteredCourses.length === 0 ? (
          <div className="mt-10 bg-white border border-slate-200 rounded-xl p-12 text-center">
            <p className="font-display text-lg font-bold text-slate-900">No matching courses found</p>
            <p className="text-sm text-slate-600 mt-1">
              Try clearing one or more filters to view all available institutional courses.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] rounded-lg cursor-pointer"
            >
              Show All Courses
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => {
              const enrolledCount = dataset.enrollments.filter((e) => e.courseId === course.id).length;
              const isEnrolled = currentUser
                ? dataset.enrollments.some(
                    (e) => e.courseId === course.id && e.traineeId === currentUser.id
                  )
                : false;

              return (
                <Link
                  key={course.id}
                  to={`/courses/${course.id}`}
                  className="group bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-[#2563EB] transition-colors flex flex-col"
                >
                  <CourseCover
                    title={course.title}
                    category={course.category}
                    thumbnailUrl={course.thumbnailUrl}
                    accentColor={course.accentColor}
                  />
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>{course.category} · {course.difficulty}</span>
                      <span className="tabular-nums">{course.durationHours}h</span>
                    </div>

                    <h2 className="font-display text-base font-bold text-slate-900 mt-2 group-hover:text-[#2563EB] transition-colors">
                      {course.title}
                    </h2>

                    <p className="text-sm text-slate-600 mt-2 line-clamp-2 flex-1">
                      {course.description}
                    </p>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-600">{course.trainerName}</span>
                      <span className={isEnrolled ? 'font-semibold text-emerald-700' : 'text-slate-500 tabular-nums'}>
                        {isEnrolled ? 'Enrolled' : `${enrolledCount} enrolled`}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      <PublicFooter />
    </div>
  );
};
