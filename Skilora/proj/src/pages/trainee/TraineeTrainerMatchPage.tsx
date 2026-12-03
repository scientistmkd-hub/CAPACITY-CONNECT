import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, UserCheck } from 'lucide-react';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { analyzeSkillGaps, matchTrainersToRequirements } from '../../services/matchingService';
import type { CourseCategory } from '../../types';

export const TraineeTrainerMatchPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset } = useAppData();

  if (!currentUser) return null;

  const mySkills = dataset.skills.filter((s) => s.userId === currentUser.id);
  const gaps = analyzeSkillGaps(mySkills, dataset.courses);
  const defaultSkillsText = gaps
    .filter((g) => g.gap > 0)
    .map((g) => g.skillName)
    .join(', ') || 'JavaScript, Python';

  const [skillsQuery, setSkillsQuery] = useState(defaultSkillsText);
  const [selectedCategory, setSelectedCategory] = useState<CourseCategory | 'All'>('All');
  const [selectedTrainerId, setSelectedTrainerId] = useState<string | null>(null);

  const matches = useMemo(() => {
    const reqSkills = skillsQuery
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const reqCategories =
      selectedCategory === 'All'
        ? Array.from(new Set(gaps.filter((g) => g.gap > 0).map((g) => g.category)))
        : [selectedCategory];
    return matchTrainersToRequirements(
      dataset.users,
      dataset.trainers,
      reqSkills,
      reqCategories
    );
  }, [dataset.users, dataset.trainers, skillsQuery, selectedCategory, gaps]);

  const activeTrainer = selectedTrainerId
    ? matches.find((m) => m.trainer.id === selectedTrainerId)
    : null;

  return (
    <DashboardShell
      title="Smart Trainer Matching"
      subtitle="Transparent rule-based trainer recommendations tailored to your skill gaps"
    >
      <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-7">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Skills You Want Training In (auto-filled from your skill gaps)
          </label>
          <input
            type="text"
            value={skillsQuery}
            onChange={(e) => setSkillsQuery(e.target.value)}
            placeholder="e.g. JavaScript, Python, Cybersecurity"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
          />
        </div>
        <div className="md:col-span-5">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Focus Category
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as CourseCategory | 'All')}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#2563EB]"
          >
            <option value="All">Auto-match from Skill Gaps</option>
            <option value="Web Development">Web Development</option>
            <option value="Programming">Programming</option>
            <option value="Artificial Intelligence">Artificial Intelligence</option>
            <option value="Data Science">Data Science</option>
            <option value="Cybersecurity">Cybersecurity</option>
            <option value="Communication Skills">Communication Skills</option>
            <option value="Leadership">Leadership</option>
          </select>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {matches.map((item) => (
          <div
            key={item.trainer.id}
            className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    {item.trainer.fullName}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">{item.profile.headline}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono-tabular text-xl font-bold text-[#2563EB]">
                    {item.matchScore}%
                  </p>
                  <p className="text-[11px] text-slate-500">Match Score</p>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                <p>
                  <span className="font-semibold text-slate-800">Skills:</span>{' '}
                  {item.profile.expertise.join(', ')}
                </p>
                <p>
                  <span className="font-semibold text-slate-800">Experience:</span>{' '}
                  {item.profile.experienceYears} years · {item.profile.rating.toFixed(1)}{' '}
                  <Star className="w-3 h-3 inline text-amber-500" />
                </p>
                <p className="text-slate-500">Basis: {item.rationale}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedTrainerId(item.trainer.id)}
              className="mt-5 w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 text-xs font-semibold text-white bg-[#14213D] hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              View Trainer Profile
            </button>
          </div>
        ))}
      </div>

      {/* Trainer Profile Drawer/Modal */}
      {activeTrainer && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-bold text-[#14213D]">
                  {activeTrainer.trainer.fullName}
                </h3>
                <p className="text-sm text-slate-600">{activeTrainer.profile.headline}</p>
              </div>
              <span className="font-mono-tabular text-lg font-bold text-[#2563EB]">
                {activeTrainer.matchScore}% Match
              </span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{activeTrainer.trainer.bio}</p>

            <div className="text-xs text-slate-600 space-y-1 border-t border-slate-100 pt-3">
              <p><strong>Institution:</strong> {activeTrainer.trainer.institution}</p>
              <p><strong>Availability:</strong> {activeTrainer.profile.availability}</p>
              <p><strong>Specializations:</strong> {activeTrainer.profile.specializations.join(', ')}</p>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <p className="text-xs font-semibold text-slate-800 mb-2">Courses by this Trainer:</p>
              <div className="space-y-2">
                {dataset.courses
                  .filter((c) => c.trainerId === activeTrainer.trainer.id && c.status === 'approved')
                  .map((c) => (
                    <Link
                      key={c.id}
                      to={`/courses/${c.id}`}
                      className="block text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      · {c.title} ({c.difficulty})
                    </Link>
                  ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedTrainerId(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#14213D] rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
