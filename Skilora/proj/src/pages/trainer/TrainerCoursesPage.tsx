import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import type { Course, CourseCategory, DifficultyLevel } from '../../types';

export const TrainerCoursesPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, updateCourse, deleteCourse, addLessonToCourse } = useAppData();
  const { showToast } = useToast();

  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [lessonModalCourse, setLessonModalCourse] = useState<Course | null>(null);
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDuration, setLessonDuration] = useState(45);
  const [lessonSummary, setLessonSummary] = useState('');

  if (!currentUser) return null;

  const myCourses = dataset.courses.filter((c) => c.trainerId === currentUser.id);

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    updateCourse(editingCourse.id, {
      title: editingCourse.title,
      description: editingCourse.description,
      category: editingCourse.category,
      difficulty: editingCourse.difficulty,
      durationHours: Number(editingCourse.durationHours),
    });
    setEditingCourse(null);
    showToast('Course Updated', 'Changes saved to your course.');
  };

  const handleAddLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonModalCourse || !lessonTitle.trim()) return;
    const existingCount = dataset.lessons.filter((l) => l.courseId === lessonModalCourse.id).length;
    addLessonToCourse(lessonModalCourse.id, {
      title: lessonTitle.trim(),
      durationMinutes: Number(lessonDuration) || 40,
      summary: lessonSummary.trim() || 'Guided module walkthrough and practice tasks.',
      order: existingCount + 1,
    });
    setLessonTitle('');
    setLessonSummary('');
    setLessonModalCourse(null);
    showToast('Lesson Added', 'Curriculum updated.');
  };

  return (
    <DashboardShell title="My Courses" subtitle="Edit course details, add curriculum lessons, or remove courses">
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-slate-600 tabular-nums">
          You manage {myCourses.length} course{myCourses.length === 1 ? '' : 's'}
        </p>
        <Link
          to="/trainer/create-course"
          className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg"
        >
          Create New Course
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {myCourses.map((course) => {
          const lessonsCount = dataset.lessons.filter((l) => l.courseId === course.id).length;
          const enrolledCount = dataset.enrollments.filter((e) => e.courseId === course.id).length;
          return (
            <div key={course.id} className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{course.category} · {course.difficulty}</span>
                  <span className="capitalize font-semibold text-emerald-700">{course.status}</span>
                </div>
                <h2 className="font-display text-lg font-bold text-[#14213D] mt-1.5">
                  {course.title}
                </h2>
                <p className="text-sm text-slate-600 mt-2 line-clamp-2">{course.description}</p>
                <p className="text-xs text-slate-500 mt-3 tabular-nums">
                  {lessonsCount} lessons · {course.durationHours}h · {enrolledCount} enrolled
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingCourse(course)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setLessonModalCourse(course)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#2563EB] border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Lesson
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteCourse(course.id);
                    showToast('Course Deleted', `${course.title} removed.`);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-50 ml-auto cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Modal */}
      {editingCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveEdit} className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#14213D]">Edit Course</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Course Title</label>
              <input
                type="text"
                required
                value={editingCourse.title}
                onChange={(e) => setEditingCourse({ ...editingCourse, title: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                rows={3}
                required
                value={editingCourse.description}
                onChange={(e) => setEditingCourse({ ...editingCourse, description: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={editingCourse.category}
                  onChange={(e) => setEditingCourse({ ...editingCourse, category: e.target.value as CourseCategory })}
                  className="w-full px-2 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  {['Programming', 'Web Development', 'Artificial Intelligence', 'Data Science', 'Cybersecurity', 'Communication Skills', 'Digital Skills', 'Leadership', 'Professional Development'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
                <select
                  value={editingCourse.difficulty}
                  onChange={(e) => setEditingCourse({ ...editingCourse, difficulty: e.target.value as DifficultyLevel })}
                  className="w-full px-2 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Hours</label>
                <input
                  type="number"
                  min={1}
                  value={editingCourse.durationHours}
                  onChange={(e) => setEditingCourse({ ...editingCourse, durationHours: Number(e.target.value) })}
                  className="w-full px-2 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-lg cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Lesson Modal */}
      {lessonModalCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={handleAddLesson} className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#14213D]">
              Add Lesson to {lessonModalCourse.title}
            </h3>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Lesson Title</label>
              <input
                type="text"
                required
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                placeholder="e.g. REST API Error Handling Patterns"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (minutes)</label>
              <input
                type="number"
                min={5}
                value={lessonDuration}
                onChange={(e) => setLessonDuration(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Summary</label>
              <textarea
                rows={2}
                value={lessonSummary}
                onChange={(e) => setLessonSummary(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setLessonModalCourse(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-lg cursor-pointer"
              >
                Add Lesson
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardShell>
  );
};
