import React, { useState } from 'react';
import { Check, Edit3, Trash2, X } from 'lucide-react';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import type { Course } from '../../types';

export const AdminCoursesPage: React.FC = () => {
  const { dataset, setCourseStatus, updateCourse, deleteCourse } = useAppData();
  const { showToast } = useToast();
  const [editing, setEditing] = useState<Course | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateCourse(editing.id, {
      title: editing.title,
      difficulty: editing.difficulty,
      durationHours: Number(editing.durationHours),
    });
    setEditing(null);
    showToast('Course Updated', 'Course details updated by administrator.');
  };

  return (
    <DashboardShell title="Course Governance" subtitle="Approve, reject, edit, or delete platform courses">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Course Title</th>
                <th className="py-3 px-4 font-semibold">Trainer</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dataset.courses.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-semibold text-slate-900">{c.title}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">{c.trainerName}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">
                    {c.category} · {c.difficulty}
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold capitalize">
                    <span
                      className={
                        c.status === 'approved'
                          ? 'text-emerald-700'
                          : c.status === 'pending'
                            ? 'text-amber-700'
                            : 'text-rose-700'
                      }
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                    {c.status !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => {
                          setCourseStatus(c.id, 'approved');
                          showToast('Course Approved', `${c.title} is now visible to trainees.`);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200 rounded cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        Approve
                      </button>
                    )}
                    {c.status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => {
                          setCourseStatus(c.id, 'rejected');
                          showToast('Course Rejected', `${c.title} hidden from catalog.`, 'info');
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-amber-700 border border-amber-200 rounded cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                        Reject
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditing(c)}
                      className="p-1.5 text-slate-500 hover:text-[#2563EB] cursor-pointer"
                      aria-label="Edit course"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteCourse(c.id);
                        showToast('Course Deleted', `${c.title} deleted.`);
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label="Delete course"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#14213D]">Edit Course</h3>
            <input
              type="text"
              required
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={editing.difficulty}
                onChange={(e) => setEditing({ ...editing, difficulty: e.target.value as Course['difficulty'] })}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <input
                type="number"
                min={1}
                value={editing.durationHours}
                onChange={(e) => setEditing({ ...editing, durationHours: Number(e.target.value) })}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-lg cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardShell>
  );
};
