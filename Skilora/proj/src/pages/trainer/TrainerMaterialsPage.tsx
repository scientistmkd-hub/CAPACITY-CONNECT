import React, { useState } from 'react';
import { ExternalLink, FileText, Trash2, Upload } from 'lucide-react';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import type { MaterialType } from '../../types';

export const TrainerMaterialsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, addMaterial, deleteMaterial } = useAppData();
  const { showToast } = useToast();

  if (!currentUser) return null;

  const myCourses = dataset.courses.filter((c) => c.trainerId === currentUser.id);
  const myCourseIds = new Set(myCourses.map((c) => c.id));
  const myMaterials = dataset.materials.filter((m) => myCourseIds.has(m.courseId));

  const [courseId, setCourseId] = useState(myCourses[0]?.id || '');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<MaterialType>('PDF');
  const [urlOrPath, setUrlOrPath] = useState('');
  const [description, setDescription] = useState('');
  const [fileSize, setFileSize] = useState('2.0 MB');

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId || !title.trim()) {
      showToast('Validation Error', 'Select a course and enter a material title.', 'error');
      return;
    }

    addMaterial({
      courseId,
      title: title.trim(),
      type,
      urlOrPath: urlOrPath.trim() || 'https://developer.mozilla.org/',
      description: description.trim() || 'Course study reference.',
      uploadedBy: currentUser.fullName,
      fileSize,
    });
    setTitle('');
    setUrlOrPath('');
    setDescription('');
    showToast('Material Uploaded', 'Learning material added and enrolled students notified.');
  };

  return (
    <DashboardShell
      title="Learning Materials"
      subtitle="Upload PDF handouts, PPT decks, video lessons, and external guides"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-bold text-[#14213D]">
            Add Learning Material
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Uses Firebase Storage when configured; otherwise stores the material link and details locally.
          </p>

          <form onSubmit={handleUpload} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Course</label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {myCourses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Format</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as MaterialType)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="PDF">PDF Document</option>
                  <option value="PPT">PPT Presentation</option>
                  <option value="Video">Video Lesson</option>
                  <option value="Text">Text Lesson</option>
                  <option value="External">External Resource</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Size / Length</label>
                <input
                  type="text"
                  value={fileSize}
                  onChange={(e) => setFileSize(e.target.value)}
                  placeholder="2.4 MB / 20 min"
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Material Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Week 3 Architecture Deck"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Resource URL or File Link
              </label>
              <input
                type="url"
                value={urlOrPath}
                onChange={(e) => setUrlOrPath(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Publish Material
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-display text-base font-bold text-[#14213D]">
              Uploaded Materials ({myMaterials.length})
            </h2>
          </div>

          <div className="divide-y divide-slate-100">
            {myMaterials.map((mat) => {
              const course = myCourses.find((c) => c.id === mat.courseId);
              return (
                <div key={mat.id} className="p-4 sm:p-5 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg shrink-0">
                      <FileText className="w-4 h-4 text-[#2563EB]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{mat.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {mat.type} · {course?.title} · {mat.fileSize}
                      </p>
                      <p className="text-xs text-slate-600 mt-1">{mat.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={mat.urlOrPath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-slate-500 hover:text-[#2563EB]"
                      aria-label="Open material"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        deleteMaterial(mat.id);
                        showToast('Material Removed', `${mat.title} deleted.`);
                      }}
                      className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label="Delete material"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
            {myMaterials.length === 0 && (
              <p className="p-8 text-center text-sm text-slate-500">
                No materials uploaded for your courses yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
};
