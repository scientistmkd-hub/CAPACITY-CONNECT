import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';

export const TrainerAssessmentsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, createQuiz, updateQuiz } = useAppData();
  const { showToast } = useToast();

  if (!currentUser) return null;

  const myCourses = dataset.courses.filter((c) => c.trainerId === currentUser.id);
  const myCourseIds = new Set(myCourses.map((c) => c.id));
  const myQuizzes = dataset.quizzes.filter((q) => myCourseIds.has(q.courseId));

  const [courseId, setCourseId] = useState(myCourses[0]?.id || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [passingScore, setPassingScore] = useState(60);
  const [dueDate, setDueDate] = useState('2026-12-28');
  const [questions, setQuestions] = useState([
    {
      question: '',
      options: ['', '', '', ''] as [string, string, string, string],
      correctIndex: 0,
      explanation: '',
    },
  ]);

  const handleCreateQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId || !title.trim() || questions.some((q) => !q.question.trim() || q.options.some((o) => !o.trim()))) {
      showToast('Validation Error', 'Complete the quiz title and all question options.', 'error');
      return;
    }

    const quizIdTmp = `quiz-${Date.now().toString().slice(-6)}`;
    createQuiz({
      courseId,
      title: title.trim(),
      description: description.trim() || 'Course competency verification assessment.',
      durationMinutes: Number(durationMinutes) || 15,
      passingScore: Number(passingScore) || 60,
      dueDate,
      createdBy: currentUser.id,
      questions: questions.map((q, idx) => ({
        id: `q-${quizIdTmp}-${idx + 1}`,
        quizId: quizIdTmp,
        question: q.question.trim(),
        options: q.options.map((o) => o.trim()) as [string, string, string, string],
        correctIndex: q.correctIndex,
        explanation: q.explanation.trim() || 'Verified from course curriculum.',
      })),
    });

    setTitle('');
    setDescription('');
    setQuestions([
      { question: '', options: ['', '', '', ''], correctIndex: 0, explanation: '' },
    ]);
    showToast('Assessment Created', 'MCQ quiz published and enrolled trainees notified.');
  };

  return (
    <DashboardShell
      title="Trainer Assessments"
      subtitle="Create MCQ quizzes, update deadlines, and monitor quiz submissions"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-bold text-[#14213D]">Create New MCQ Quiz</h2>

          <form onSubmit={handleCreateQuiz} className="mt-4 space-y-4">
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

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Quiz Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Module 2 Competency Check"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Minutes</label>
                <input
                  type="number"
                  min={5}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Pass %</label>
                <input
                  type="number"
                  min={40}
                  max={100}
                  value={passingScore}
                  onChange={(e) => setPassingScore(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-800">MCQ Questions</p>
                <button
                  type="button"
                  onClick={() =>
                    setQuestions((prev) => [
                      ...prev,
                      { question: '', options: ['', '', '', ''], correctIndex: 0, explanation: '' },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Question
                </button>
              </div>

              {questions.map((q, qIdx) => (
                <div key={qIdx} className="p-3.5 bg-[#F8FAFC] border border-slate-200 rounded-lg space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">Question {qIdx + 1}</span>
                    {questions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qIdx))}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Question text..."
                    value={q.question}
                    onChange={(e) =>
                      setQuestions((prev) =>
                        prev.map((item, i) => (i === qIdx ? { ...item, question: e.target.value } : item))
                      )
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => (
                      <input
                        key={optIdx}
                        type="text"
                        required
                        placeholder={`Option ${['A', 'B', 'C', 'D'][optIdx]}`}
                        value={opt}
                        onChange={(e) =>
                          setQuestions((prev) =>
                            prev.map((item, i) => {
                              if (i !== qIdx) return item;
                              const nextOpts = [...item.options] as [string, string, string, string];
                              nextOpts[optIdx] = e.target.value;
                              return { ...item, options: nextOpts };
                            })
                          )
                        }
                        className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={q.correctIndex}
                      onChange={(e) =>
                        setQuestions((prev) =>
                          prev.map((item, i) =>
                            i === qIdx ? { ...item, correctIndex: Number(e.target.value) } : item
                          )
                        )
                      }
                      className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                    >
                      <option value={0}>Correct: Option A</option>
                      <option value={1}>Correct: Option B</option>
                      <option value={2}>Correct: Option C</option>
                      <option value={3}>Correct: Option D</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Short explanation (optional)"
                      value={q.explanation}
                      onChange={(e) =>
                        setQuestions((prev) =>
                          prev.map((item, i) =>
                            i === qIdx ? { ...item, explanation: e.target.value } : item
                          )
                        )
                      }
                      className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
            >
              Create Assessment
            </button>
          </form>
        </div>

        {/* Existing Quizzes & Deadlines */}
        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#14213D]">
            Published Assessments ({myQuizzes.length})
          </h2>

          {myQuizzes.map((qz) => {
            const course = myCourses.find((c) => c.id === qz.courseId);
            const submissions = dataset.results.filter((r) => r.quizId === qz.id);
            const avgScore =
              submissions.length > 0
                ? Math.round(
                    submissions.reduce((acc, r) => acc + r.scorePercent, 0) / submissions.length
                  )
                : 0;
            return (
              <div key={qz.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#2563EB]">{course?.title}</p>
                    <h3 className="font-display text-base font-bold text-slate-900 mt-0.5">
                      {qz.title}
                    </h3>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-slate-700">
                    {qz.questions.length} Qs
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">Deadline:</span>
                    <input
                      type="date"
                      value={qz.dueDate}
                      onChange={(e) => {
                        updateQuiz(qz.id, { dueDate: e.target.value });
                        showToast('Deadline Updated', `New deadline set to ${e.target.value}.`);
                      }}
                      className="px-2 py-1 border border-slate-300 rounded text-xs"
                    />
                  </div>
                  <span className="tabular-nums text-slate-600">
                    {submissions.length} submissions · Avg {avgScore}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardShell>
  );
};
