import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  ExternalLink,
  FileText,
  PlayCircle,
  Presentation,
  Star,
} from 'lucide-react';
import { PublicNavbar } from '../../components/common/PublicNavbar';
import { PublicFooter } from '../../components/common/PublicFooter';
import { CourseCover } from '../../components/common/CourseCover';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const CourseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { dataset, enrollInCourse, toggleLessonComplete, submitFeedback } = useAppData();
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const course = dataset.courses.find((c) => c.id === id);
  const lessons = dataset.lessons
    .filter((l) => l.courseId === id)
    .sort((a, b) => a.order - b.order);
  const materials = dataset.materials.filter((m) => m.courseId === id);
  const courseQuizzes = dataset.quizzes.filter((q) => q.courseId === id);
  const courseFeedback = dataset.feedback.filter((f) => f.courseId === id);
  const enrollmentCount = dataset.enrollments.filter((e) => e.courseId === id).length;

  const enrollment = currentUser
    ? dataset.enrollments.find((e) => e.courseId === id && e.traineeId === currentUser.id)
    : undefined;

  // Feedback form state
  const [courseRating, setCourseRating] = useState(5);
  const [trainerRating, setTrainerRating] = useState(5);
  const [courseQuality, setCourseQuality] = useState(5);
  const [learningExperience, setLearningExperience] = useState(5);
  const [suggestions, setSuggestions] = useState('');

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
        <PublicNavbar />
        <main className="flex-1 max-w-4xl mx-auto px-4 py-16 text-center">
          <h1 className="font-display text-2xl font-bold text-slate-900">Course Not Found</h1>
          <p className="text-slate-600 mt-2">The requested course may have been removed.</p>
          <Link
            to="/courses"
            className="inline-block mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] rounded-lg"
          >
            Back to Catalog
          </Link>
        </main>
        <PublicFooter />
      </div>
    );
  }

  const handleEnroll = () => {
    if (!currentUser) {
      navigate('/login', { state: { from: `/courses/${course.id}` } });
      return;
    }
    if (currentUser.role !== 'trainee') {
      showToast('Trainee Account Required', 'Only trainee accounts enroll in courses.', 'info');
      return;
    }
    enrollInCourse(course.id, currentUser.id);
    showToast('Enrolled Successfully', `You are now enrolled in ${course.title}.`);
  };

  const handleToggleLesson = (lessonId: string) => {
    if (!currentUser || !enrollment) return;
    toggleLessonComplete(course.id, currentUser.id, lessonId);
    showToast('Progress Updated', 'Lesson completion saved to your learning record.');
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    if (suggestions.trim().length < 5) {
      showToast('Feedback Required', 'Please share a brief comment or suggestion.', 'error');
      return;
    }
    submitFeedback({
      courseId: course.id,
      traineeId: currentUser.id,
      traineeName: currentUser.fullName,
      courseRating,
      trainerRating,
      courseQuality,
      learningExperience,
      suggestions: suggestions.trim(),
    });
    setSuggestions('');
    showToast('Thank You', 'Your course feedback has been recorded for trainer & admin review.');
  };

  const renderMaterialIcon = (type: string) => {
    if (type === 'Video') return <PlayCircle className="w-4 h-4 text-[#2563EB]" />;
    if (type === 'PPT') return <Presentation className="w-4 h-4 text-amber-600" />;
    return <FileText className="w-4 h-4 text-slate-600" />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full">
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#14213D]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Course Catalog
        </Link>

        {/* Course Header */}
        <div className="mt-5 bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <CourseCover
              title={course.title}
              category={course.category}
              thumbnailUrl={course.thumbnailUrl}
              accentColor={course.accentColor}
              className="h-64 lg:h-full w-full"
            />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-[#2563EB]">{course.category}</span>
                <span aria-hidden="true">·</span>
                <span>{course.difficulty}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{course.durationHours} hours</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{enrollmentCount} learners enrolled</span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#14213D] mt-2">
                {course.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
                {course.description}
              </p>

              <p className="text-sm text-slate-700 mt-4">
                Instructor: <span className="font-semibold text-slate-900">{course.trainerName}</span>
              </p>

              {course.targetSkills.length > 0 && (
                <p className="text-xs text-slate-500 mt-2">
                  Target Competencies:{' '}
                  {course.targetSkills.map((s) => `${s.name} (${s.targetLevel}%)`).join(' · ')}
                </p>
              )}
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              {enrollment ? (
                <div className="flex-1 min-w-[220px]">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-1.5">
                    <span>
                      Status: {enrollment.status === 'completed' ? 'Completed' : 'In Progress'}
                    </span>
                    <span className="font-mono-tabular">{enrollment.progressPercent}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] transition-all duration-300"
                      style={{ width: `${enrollment.progressPercent}%` }}
                    />
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleEnroll}
                  className="px-6 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors cursor-pointer"
                >
                  Enroll in Course
                </button>
              )}

              {courseQuizzes.length > 0 && (
                <Link
                  to={currentUser?.role === 'trainee' ? '/dashboard/assessments' : '/login'}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#14213D] border border-slate-300 hover:bg-slate-50 rounded-lg"
                >
                  <ClipboardCheck className="w-4 h-4 text-[#2563EB]" />
                  Take Module Assessment
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Two-column Body */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            {/* Lessons & Interactive Completion */}
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-lg font-bold text-[#14213D]">
                  Course Curriculum ({lessons.length} Lessons)
                </h2>
                {!enrollment && (
                  <span className="text-xs text-slate-500">Enroll to mark lessons completed</span>
                )}
              </div>

              <div className="mt-4 divide-y divide-slate-100">
                {lessons.map((lesson) => {
                  const done = enrollment?.completedLessonIds.includes(lesson.id) ?? false;
                  return (
                    <div key={lesson.id} className="py-4 flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          disabled={!enrollment}
                          onClick={() => handleToggleLesson(lesson.id)}
                          className={`mt-0.5 shrink-0 ${
                            enrollment ? 'cursor-pointer' : 'opacity-40 cursor-not-allowed'
                          }`}
                          aria-label={`Mark ${lesson.title} as ${done ? 'incomplete' : 'complete'}`}
                        >
                          {done ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-300 hover:text-[#2563EB]" />
                          )}
                        </button>
                        <div>
                          <p className={`text-sm font-semibold ${done ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                            {lesson.order}. {lesson.title}
                          </p>
                          <p className="text-xs text-slate-600 mt-1">{lesson.summary}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-500 shrink-0 tabular-nums">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{lesson.durationMinutes}m</span>
                      </div>
                    </div>
                  );
                })}
                {lessons.length === 0 && (
                  <p className="py-6 text-sm text-slate-500">
                    No lessons added to this course yet.
                  </p>
                )}
              </div>
            </section>

            {/* Learning Materials */}
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="font-display text-lg font-bold text-[#14213D]">
                Learning Materials ({materials.length})
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                PDF handouts, PPT decks, video walkthroughs, and reading guides.
              </p>

              <div className="mt-4 divide-y divide-slate-100">
                {materials.map((mat) => (
                  <div key={mat.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg shrink-0">
                        {renderMaterialIcon(mat.type)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{mat.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {mat.type} · {mat.fileSize || 'Resource'} · Uploaded {mat.uploadedAt}
                        </p>
                        <p className="text-xs text-slate-600 mt-1">{mat.description}</p>
                      </div>
                    </div>
                    <a
                      href={mat.urlOrPath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#2563EB] border border-slate-200 rounded-lg hover:bg-slate-50 shrink-0"
                    >
                      Open
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}
                {materials.length === 0 && (
                  <p className="py-6 text-sm text-slate-500">No materials uploaded yet.</p>
                )}
              </div>
            </section>

            {/* Feedback Submission */}
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="font-display text-lg font-bold text-[#14213D]">
                Course Feedback & Reviews ({courseFeedback.length})
              </h2>

              <div className="mt-4 space-y-4">
                {courseFeedback.map((fb) => (
                  <div key={fb.id} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-slate-900">{fb.traineeName}</span>
                      <span className="tabular-nums">
                        Course {fb.courseRating}/5 · Trainer {fb.trainerRating}/5 · {fb.createdAt}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mt-1.5">{fb.suggestions}</p>
                  </div>
                ))}
              </div>

              {currentUser?.role === 'trainee' && (
                <form onSubmit={handleFeedbackSubmit} className="mt-6 pt-5 border-t border-slate-200 space-y-4">
                  <p className="text-sm font-semibold text-slate-900">Submit Your Course Feedback</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    {[
                      { label: 'Course Rating', val: courseRating, set: setCourseRating },
                      { label: 'Trainer Rating', val: trainerRating, set: setTrainerRating },
                      { label: 'Course Quality', val: courseQuality, set: setCourseQuality },
                      { label: 'Experience', val: learningExperience, set: setLearningExperience },
                    ].map((field) => (
                      <label key={field.label} className="block">
                        <span className="text-slate-600 font-medium flex items-center gap-1">
                          <Star className="w-3 h-3 text-amber-500" />
                          {field.label}
                        </span>
                        <select
                          value={field.val}
                          onChange={(e) => field.set(Number(e.target.value))}
                          className="mt-1 w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-900"
                        >
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>{n} / 5</option>
                          ))}
                        </select>
                      </label>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    value={suggestions}
                    onChange={(e) => setSuggestions(e.target.value)}
                    placeholder="Share what worked well or suggestions to improve this course..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
                  >
                    Submit Feedback
                  </button>
                </form>
              )}
            </section>
          </div>

          {/* Right Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="font-display text-base font-bold text-[#14213D]">
                Learning Objectives
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
                {course.learningObjectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="font-display text-base font-bold text-[#14213D]">Prerequisites</h3>
              <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
                {course.prerequisites.map((pre, idx) => (
                  <li key={idx}>· {pre}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};
