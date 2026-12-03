import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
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

export const TrainerCreateCoursePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { createCourse } = useAppData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CourseCategory>('Web Development');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Intermediate');
  const [durationHours, setDurationHours] = useState(16);
  const [objectivesText, setObjectivesText] = useState(
    'Build practical problem-solving fluency\nComplete hands-on assessment modules'
  );
  const [prerequisitesText, setPrerequisitesText] = useState('Basic programming familiarity');
  const [targetSkillName, setTargetSkillName] = useState('TypeScript');
  const [lessons, setLessons] = useState([
    { title: 'Core Architecture & Fundamentals', durationMinutes: 45, summary: 'Foundational concepts and setup.' },
    { title: 'Applied Lab & Capstone Review', durationMinutes: 60, summary: 'Practical implementation and validation.' },
  ]);

  if (!currentUser) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 5 || description.trim().length < 15) {
      showToast('Validation Error', 'Please provide a descriptive course title and description.', 'error');
      return;
    }

    createCourse(
      {
        title: title.trim(),
        description: description.trim(),
        category,
        difficulty,
        trainerId: currentUser.id,
        trainerName: currentUser.fullName,
        durationHours: Number(durationHours) || 10,
        learningObjectives: objectivesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        prerequisites: prerequisitesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        targetSkills: targetSkillName
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .map((name) => ({ name, targetLevel: 80 })),
        accentColor: '#2563EB',
        status: 'approved',
      },
      lessons.map((l, i) => ({ ...l, order: i + 1 }))
    );

    showToast('Course Published', `"${title.trim()}" is now live in the catalog.`);
    navigate('/trainer/courses');
  };

  return (
    <DashboardShell title="Create New Course" subtitle="Author curriculum, target competencies, and lessons">
      <form onSubmit={handleSubmit} className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Course Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Cloud-Native TypeScript Microservices"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Course Description</label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Summarize what learners will build and master..."
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CourseCategory)}
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (Hours)</label>
            <input
              type="number"
              min={1}
              max={200}
              value={durationHours}
              onChange={(e) => setDurationHours(Number(e.target.value))}
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Target Skills (comma-separated for Skill Gap Matching)
          </label>
          <input
            type="text"
            value={targetSkillName}
            onChange={(e) => setTargetSkillName(e.target.value)}
            placeholder="TypeScript, Node.js, REST APIs"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Learning Objectives (one per line)
            </label>
            <textarea
              rows={3}
              value={objectivesText}
              onChange={(e) => setObjectivesText(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Prerequisites (one per line)
            </label>
            <textarea
              rows={3}
              value={prerequisitesText}
              onChange={(e) => setPrerequisitesText(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        {/* Lessons Builder */}
        <div className="pt-4 border-t border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-[#14213D]">Initial Curriculum Lessons</p>
            <button
              type="button"
              onClick={() =>
                setLessons((prev) => [
                  ...prev,
                  { title: '', durationMinutes: 45, summary: '' },
                ])
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Lesson Row
            </button>
          </div>

          {lessons.map((l, idx) => (
            <div key={idx} className="p-3 bg-[#F8FAFC] border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <input
                type="text"
                required
                placeholder={`Lesson ${idx + 1} title`}
                value={l.title}
                onChange={(e) =>
                  setLessons((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                  )
                }
                className="sm:col-span-5 px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
              />
              <input
                type="text"
                placeholder="Brief summary"
                value={l.summary}
                onChange={(e) =>
                  setLessons((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, summary: e.target.value } : item))
                  )
                }
                className="sm:col-span-5 px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
              />
              <div className="sm:col-span-2 flex items-center gap-1">
                <input
                  type="number"
                  min={5}
                  value={l.durationMinutes}
                  onChange={(e) =>
                    setLessons((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, durationMinutes: Number(e.target.value) } : item
                      )
                    )
                  }
                  className="w-full px-2 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
                {lessons.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setLessons((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                    aria-label="Remove lesson"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
        >
          Publish Course
        </button>
      </form>
    </DashboardShell>
  );
};
