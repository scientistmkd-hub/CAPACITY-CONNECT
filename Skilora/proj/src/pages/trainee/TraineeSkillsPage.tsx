import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import type { CourseCategory } from '../../types';

const CATEGORIES: CourseCategory[] = [
  'Web Development',
  'Programming',
  'Artificial Intelligence',
  'Data Science',
  'Cybersecurity',
  'Communication Skills',
  'Digital Skills',
  'Leadership',
  'Professional Development',
];

export const TraineeSkillsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, upsertSkill, deleteSkill } = useAppData();
  const { showToast } = useToast();

  const [skillName, setSkillName] = useState('');
  const [category, setCategory] = useState<CourseCategory>('Web Development');
  const [proficiency, setProficiency] = useState(50);
  const [targetLevel, setTargetLevel] = useState(80);

  if (!currentUser) return null;

  const mySkills = dataset.skills.filter((s) => s.userId === currentUser.id);

  const handleAddOrUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (skillName.trim().length < 2) {
      showToast('Validation Error', 'Enter a skill name (e.g. React, SQL, Python).', 'error');
      return;
    }
    upsertSkill({
      userId: currentUser.id,
      name: skillName.trim(),
      category,
      proficiency,
      targetLevel,
    });
    setSkillName('');
    showToast('Skill Profile Updated', `${skillName.trim()} saved at ${proficiency}% proficiency.`);
  };

  return (
    <DashboardShell title="My Skills Profile" subtitle="Add competencies, update levels, and track progression">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Add / Update Skill Form */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-bold text-[#14213D]">Add or Update Skill</h2>
          <p className="text-xs text-slate-500 mt-1">
            Skills feed directly into your Skill Gap Analysis and Trainer Matching score.
          </p>

          <form onSubmit={handleAddOrUpdate} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Skill Name</label>
              <input
                type="text"
                required
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                placeholder="e.g. TypeScript, SQL, Python"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CourseCategory)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#2563EB]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Current Proficiency</span>
                <span className="font-mono-tabular text-[#2563EB]">{proficiency}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={100}
                step={5}
                value={proficiency}
                onChange={(e) => setProficiency(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Target Competency</span>
                <span className="font-mono-tabular text-[#14213D]">{targetLevel}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                step={5}
                value={targetLevel}
                onChange={(e) => setTargetLevel(Number(e.target.value))}
                className="w-full accent-[#14213D]"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Save Skill Level
            </button>
          </form>
        </div>

        {/* Radar Chart Comparison */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-bold text-[#14213D]">
            Competency Radar Overview
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Visual comparison between your current proficiency and target role requirements
          </p>

          {mySkills.length >= 3 ? (
            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={mySkills}>
                  <PolarGrid stroke="#CBD5E1" />
                  <PolarAngleAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Radar
                    name="Current %"
                    dataKey="proficiency"
                    stroke="#2563EB"
                    fill="#2563EB"
                    fillOpacity={0.35}
                  />
                  <Radar
                    name="Target %"
                    dataKey="targetLevel"
                    stroke="#06B6D4"
                    fill="#06B6D4"
                    fillOpacity={0.15}
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="py-16 text-center text-sm text-slate-500">
              Add at least 3 skills to visualize your competency radar chart.
            </div>
          )}
        </div>
      </div>

      {/* Skills List */}
      <div className="mt-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-display text-base font-bold text-[#14213D]">
            Recorded Skills ({mySkills.length})
          </h2>
        </div>

        <div className="divide-y divide-slate-100">
          {mySkills.map((sk) => (
            <div key={sk.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-900 text-sm">{sk.name}</span>
                  <span aria-hidden="true">·</span>
                  <span>{sk.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#2563EB]">{sk.levelLabel}</span>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden max-w-md">
                    <div className="h-full bg-[#2563EB]" style={{ width: `${sk.proficiency}%` }} />
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-slate-700">
                    {sk.proficiency}% / {sk.targetLevel}% target
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <input
                  type="range"
                  min={5}
                  max={100}
                  step={5}
                  value={sk.proficiency}
                  aria-label={`Adjust ${sk.name} proficiency`}
                  onChange={(e) =>
                    upsertSkill({
                      userId: currentUser.id,
                      name: sk.name,
                      category: sk.category,
                      proficiency: Number(e.target.value),
                      targetLevel: sk.targetLevel,
                    })
                  }
                  className="w-28 accent-[#2563EB]"
                />
                <button
                  type="button"
                  onClick={() => {
                    deleteSkill(sk.id);
                    showToast('Skill Removed', `${sk.name} removed from your profile.`);
                  }}
                  className="p-2 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                  aria-label={`Remove ${sk.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
};
