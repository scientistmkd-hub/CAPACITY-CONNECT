import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, UserCheck } from 'lucide-react';
import { PublicNavbar } from '../../components/common/PublicNavbar';
import { PublicFooter } from '../../components/common/PublicFooter';
import { useAppData } from '../../context/AppDataContext';
import { matchTrainersToRequirements } from '../../services/matchingService';
import type { CourseCategory } from '../../types';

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

export const TrainersPage: React.FC = () => {
  const { dataset } = useAppData();
  const [skillInput, setSkillInput] = useState('Python');
  const [categoryInput, setCategoryInput] = useState<CourseCategory | 'All'>('All');

  const matches = useMemo(() => {
    const skills = skillInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const cats = categoryInput === 'All' ? [] : [categoryInput];
    return matchTrainersToRequirements(dataset.users, dataset.trainers, skills, cats);
  }, [dataset.users, dataset.trainers, skillInput, categoryInput]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full">
        <div className="max-w-3xl">
          <h1 className="font-display text-3xl font-extrabold text-[#14213D] tracking-tight">
            Expert Trainers & Smart Matching
          </h1>
          <p className="text-slate-600 mt-2">
            Enter the skills or training category you need to see transparent rule-based trainer
            compatibility scores.
          </p>
        </div>

        {/* Interactive Matching Controls */}
        <div className="mt-6 bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-6">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Desired Skills (comma-separated, e.g. Python, React, Cybersecurity)
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="e.g. Python, JavaScript, Leadership"
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Course Category
            </label>
            <select
              value={categoryInput}
              onChange={(e) => setCategoryInput(e.target.value as CourseCategory | 'All')}
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#2563EB]"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => {
                setSkillInput('');
                setCategoryInput('All');
              }}
              className="w-full py-2.5 px-4 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Trainer Cards */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matches.map((item) => {
            const trainerCourses = dataset.courses.filter(
              (c) => c.trainerId === item.trainer.id && c.status === 'approved'
            );
            return (
              <div
                key={item.trainer.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      {item.trainer.avatarUrl ? (
                        <img
                          src={item.trainer.avatarUrl}
                          alt={item.trainer.fullName}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-[#14213D] text-white font-display font-bold flex items-center justify-center shrink-0">
                          {item.trainer.fullName
                            .split(' ')
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join('')}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h2 className="font-display text-base font-bold text-slate-900 truncate">
                          {item.trainer.fullName}
                        </h2>
                        <p className="text-xs text-slate-500 truncate">{item.trainer.institution}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-mono-tabular text-lg font-bold text-[#2563EB]">
                        {item.matchScore}%
                      </p>
                      <p className="text-[11px] text-slate-500">Match</p>
                    </div>
                  </div>

                  <p className="text-sm font-medium text-slate-800 mt-4">{item.profile.headline}</p>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.trainer.bio}</p>

                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                    <p>
                      <span className="font-semibold text-slate-800">Skills:</span>{' '}
                      {item.profile.expertise.join(', ')}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800">Specializations:</span>{' '}
                      {item.profile.specializations.join(', ')}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-amber-500" />
                      <span className="tabular-nums">
                        {item.profile.rating.toFixed(1)} rating · {item.profile.experienceYears} years experience
                      </span>
                    </p>
                    <p className="text-slate-500">Match basis: {item.rationale}</p>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500 tabular-nums">
                    {trainerCourses.length} active course{trainerCourses.length === 1 ? '' : 's'}
                  </span>
                  <Link
                    to={trainerCourses[0] ? `/courses/${trainerCourses[0].id}` : '/courses'}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    View Courses
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};
