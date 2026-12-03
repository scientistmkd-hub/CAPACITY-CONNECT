import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import type { AssessmentResult, Quiz } from '../../types';

export const TraineeAssessmentsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, submitQuizAttempt } = useAppData();
  const { showToast } = useToast();

  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [reviewResult, setReviewResult] = useState<{
    quiz: Quiz;
    result: AssessmentResult;
  } | null>(null);

  useEffect(() => {
    if (!activeQuiz) return;
    if (secondsLeft <= 0) {
      handleFinishQuiz();
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuiz, secondsLeft]);

  if (!currentUser) return null;

  const myResults = dataset.results.filter((r) => r.traineeId === currentUser.id);

  const startQuiz = (quiz: Quiz) => {
    setReviewResult(null);
    setActiveQuiz(quiz);
    setCurrentIdx(0);
    setAnswers({});
    setSecondsLeft(quiz.durationMinutes * 60);
  };

  const handleFinishQuiz = () => {
    if (!activeQuiz) return;
    const res = submitQuizAttempt({
      quizId: activeQuiz.id,
      traineeId: currentUser.id,
      selectedAnswers: answers,
    });
    setReviewResult({ quiz: activeQuiz, result: res });
    setActiveQuiz(null);
    showToast(
      res.passed ? 'Assessment Passed' : 'Assessment Submitted',
      `Score: ${res.scorePercent}% (${res.correctAnswers}/${res.totalQuestions} correct).`,
      res.passed ? 'success' : 'info'
    );
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Active Quiz Taking View
  if (activeQuiz) {
    const question = activeQuiz.questions[currentIdx];
    const total = activeQuiz.questions.length;

    return (
      <DashboardShell title={activeQuiz.title} subtitle="Timed Online MCQ Assessment">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header & Timer */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500">
                Question {currentIdx + 1} of {total} · Passing Score {activeQuiz.passingScore}%
              </p>
              <p className="text-sm font-semibold text-slate-900 mt-0.5">
                {Object.keys(answers).length} of {total} answered
              </p>
            </div>
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#14213D] text-white font-mono-tabular text-sm font-semibold">
              <Clock className="w-4 h-4 text-[#06B6D4]" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>
          </div>

          {/* Question Navigation Strip */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap gap-2">
            {activeQuiz.questions.map((q, idx) => {
              const answered = answers[q.id] !== undefined;
              const isCurrent = idx === currentIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`w-9 h-9 rounded-lg text-xs font-mono-tabular font-semibold border cursor-pointer ${
                    isCurrent
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : answered
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Active Question Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <h2 className="font-display text-lg font-bold text-[#14213D]">
              {currentIdx + 1}. {question.question}
            </h2>

            <div className="mt-5 space-y-3">
              {question.options.map((opt, optIdx) => {
                const selected = answers[question.id] === optIdx;
                const letter = ['A', 'B', 'C', 'D'][optIdx];
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [question.id]: optIdx }))
                    }
                    className={`w-full text-left p-4 rounded-lg border text-sm flex items-center gap-3 transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#2563EB] bg-sky-50/70 text-[#14213D] font-semibold'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-mono-tabular font-bold shrink-0 ${
                        selected ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {letter}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2 text-sm font-semibold text-slate-700 border border-slate-300 rounded-lg disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>

              <div className="flex items-center gap-3">
                {currentIdx < total - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => Math.min(total - 1, i + 1))}
                    className="px-5 py-2 text-sm font-semibold text-white bg-[#14213D] hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinishQuiz}
                    className="px-5 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
                  >
                    Submit Assessment
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </DashboardShell>
    );
  }

  // Result Review View
  if (reviewResult) {
    const { quiz, result } = reviewResult;
    return (
      <DashboardShell title="Assessment Result" subtitle={quiz.title}>
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <p className={`text-sm font-bold flex items-center gap-2 ${result.passed ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {result.passed ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                  {result.passed ? 'PASSED' : 'NEEDS IMPROVEMENT'}
                </p>
                <h2 className="font-display text-2xl font-extrabold text-[#14213D] mt-1">
                  Score: {result.scorePercent}%
                </h2>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => startQuiz(quiz)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Retake Quiz
                </button>
                <button
                  type="button"
                  onClick={() => setReviewResult(null)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-lg cursor-pointer"
                >
                  Back to Assessments
                </button>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="p-3 bg-[#F8FAFC] rounded-lg border border-slate-200">
                <p className="text-xs text-slate-500">Total Questions</p>
                <p className="font-mono-tabular text-xl font-bold text-slate-900 mt-1">
                  {result.totalQuestions}
                </p>
              </div>
              <div className="p-3 bg-[#F8FAFC] rounded-lg border border-slate-200">
                <p className="text-xs text-slate-500">Correct Answers</p>
                <p className="font-mono-tabular text-xl font-bold text-emerald-700 mt-1">
                  {result.correctAnswers}
                </p>
              </div>
              <div className="p-3 bg-[#F8FAFC] rounded-lg border border-slate-200">
                <p className="text-xs text-slate-500">Incorrect Answers</p>
                <p className="font-mono-tabular text-xl font-bold text-rose-700 mt-1">
                  {result.incorrectAnswers}
                </p>
              </div>
              <div className="p-3 bg-[#F8FAFC] rounded-lg border border-slate-200">
                <p className="text-xs text-slate-500">Status</p>
                <p className={`text-sm font-bold mt-2 ${result.passed ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {result.passed ? 'Pass' : 'Fail'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h3 className="font-display text-base font-bold text-[#14213D]">Answer Review</h3>
            {quiz.questions.map((q, idx) => {
              const picked = result.selectedAnswers[q.id];
              const isCorrect = picked === q.correctIndex;
              return (
                <div key={q.id} className="pb-5 border-b border-slate-100 last:border-0 last:pb-0">
                  <p className="text-sm font-semibold text-slate-900">
                    {idx + 1}. {q.question}
                  </p>
                  <p className={`text-xs font-semibold mt-1.5 ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                    Your answer: {picked !== undefined ? q.options[picked] : 'Not answered'} · Correct answer: {q.options[q.correctIndex]}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">{q.explanation}</p>
                </div>
              );
            })}
          </div>
        </div>
      </DashboardShell>
    );
  }

  // Assessments Directory View
  return (
    <DashboardShell title="Online Assessments" subtitle="Take timed MCQ quizzes and review graded attempts">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {dataset.quizzes.map((quiz) => {
          const course = dataset.courses.find((c) => c.id === quiz.courseId);
          const attempts = myResults.filter((r) => r.quizId === quiz.id);
          const bestAttempt = attempts.sort((a, b) => b.scorePercent - a.scorePercent)[0];

          return (
            <div key={quiz.id} className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-[#2563EB] truncate">{course?.title || 'Course Quiz'}</span>
                  <span className="tabular-nums shrink-0">Due {quiz.dueDate}</span>
                </div>
                <h2 className="font-display text-lg font-bold text-[#14213D] mt-1.5">
                  {quiz.title}
                </h2>
                <p className="text-sm text-slate-600 mt-1.5">{quiz.description}</p>
                <p className="text-xs text-slate-500 mt-3 tabular-nums">
                  {quiz.questions.length} questions · {quiz.durationMinutes} minutes · Pass mark {quiz.passingScore}%
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                {bestAttempt ? (
                  <span className={`text-xs font-semibold tabular-nums ${bestAttempt.passed ? 'text-emerald-700' : 'text-amber-700'}`}>
                    Best Score: {bestAttempt.scorePercent}% ({bestAttempt.passed ? 'Passed' : 'Retry'})
                  </span>
                ) : (
                  <span className="text-xs text-slate-500">Not attempted yet</span>
                )}

                <div className="flex items-center gap-2">
                  {bestAttempt && (
                    <button
                      type="button"
                      onClick={() => setReviewResult({ quiz, result: bestAttempt })}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Review
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => startQuiz(quiz)}
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
                  >
                    {bestAttempt ? 'Retake Quiz' : 'Start Quiz'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Past Results Table */}
      <div className="mt-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#14213D]">My Assessment History</h2>
          <span className="text-xs text-slate-500 flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-[#06B6D4]" />
            Passing quizzes + 100% lessons auto-issues certificates
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Assessment</th>
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold text-right">Score</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myResults.map((res) => {
                const qz = dataset.quizzes.find((q) => q.id === res.quizId);
                return (
                  <tr key={res.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-slate-900">{qz?.title || res.quizId}</td>
                    <td className="py-3 px-4 text-slate-600 tabular-nums">{res.submittedAt}</td>
                    <td className="py-3 px-4 text-right font-mono-tabular font-semibold">
                      {res.scorePercent}% ({res.correctAnswers}/{res.totalQuestions})
                    </td>
                    <td className={`py-3 px-4 font-semibold text-xs ${res.passed ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {res.passed ? 'Passed' : 'Failed'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {qz && (
                        <button
                          type="button"
                          onClick={() => setReviewResult({ quiz: qz, result: res })}
                          className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                        >
                          View Review
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {myResults.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-sm text-slate-500">
                    No assessment attempts recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
};
