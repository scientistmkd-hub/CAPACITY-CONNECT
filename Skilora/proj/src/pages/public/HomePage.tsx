import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, BarChart3, BookOpen, Bot, CheckCircle2, ClipboardCheck, ShieldCheck, Target, UserCheck } from 'lucide-react';
import { PublicNavbar } from '../../components/common/PublicNavbar';
import { PublicFooter } from '../../components/common/PublicFooter';
import { CourseCover } from '../../components/common/CourseCover';
import { HERO_IMAGE_PATH } from '../../data/seedData';
import { useAppData } from '../../context/AppDataContext';

export const HomePage: React.FC = () => {
  const { dataset } = useAppData();

  const approvedCourses = dataset.courses.filter((c) => c.status === 'approved');
  const featuredCourses = approvedCourses.slice(0, 3);
  const approvedTrainers = dataset.trainers
    .filter((tp) => tp.approvalStatus === 'approved')
    .map((tp) => ({
      profile: tp,
      user: dataset.users.find((u) => u.id === tp.userId),
    }))
    .filter((item) => Boolean(item.user));

  const traineeCount = dataset.users.filter((u) => u.role === 'trainee').length;
  const totalEnrollments = dataset.enrollments.length;
  const issuedCertificates = dataset.certificates.length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-[#2563EB] tracking-wide">
              SKILORA · Smart Education Platform
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#14213D] tracking-tight leading-[1.12] mt-3 [text-wrap:balance]">
              Discover Skills. Build Futures.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 mt-5 leading-relaxed max-w-xl">
              A centralized training and competency platform that maps learner skill gaps,
              matches trainees with specialist trainers, delivers structured courses and MCQ
              assessments, and issues verifiable completion certificates.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap"
              >
                Explore Training Catalog
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center px-5 py-3 text-sm font-semibold text-[#14213D] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                Sign In
              </Link>
              <Link
                to="/verify-certificate"
                className="text-sm font-medium text-slate-600 hover:text-[#14213D] underline underline-offset-4 whitespace-nowrap"
              >
                Verify a Certificate
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <img
                src={HERO_IMAGE_PATH}
                alt="University trainees and mentor reviewing a digital skill competency framework"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Platform Statistics Strip (below hero split) */}
        <div className="border-t border-slate-200 bg-[#F8FAFC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#14213D]">
                {approvedCourses.length}
              </p>
              <p className="text-sm text-slate-600 mt-1">Structured Courses Across 9 Tracks</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#14213D]">
                {traineeCount}
              </p>
              <p className="text-sm text-slate-600 mt-1">Active Learners</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#14213D]">
                {totalEnrollments}
              </p>
              <p className="text-sm text-slate-600 mt-1">Tracked Course Enrollments</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#14213D]">
                {issuedCertificates}
              </p>
              <p className="text-sm text-slate-600 mt-1">Verifiable Certificates Issued</p>
            </div>
          </div>
        </div>
      </section>

      {/* Project Introduction & How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14213D] tracking-tight">
            How Skilora Works
          </h2>
          <p className="text-slate-600 mt-3 leading-relaxed">
            Built for colleges, training cells, and institutional cohorts to replace fragmented
            spreadsheets with one connected workflow from skill diagnosis to verified credentials.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <p className="font-mono-tabular text-sm font-semibold text-[#2563EB]">01. Diagnose</p>
            <h3 className="font-display text-lg font-bold text-slate-900 mt-2">
              Map Current Skills & Gaps
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Trainees record current proficiency across technical and communication skills. The
              platform quantifies exact percentage gaps against target job competencies.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <p className="font-mono-tabular text-sm font-semibold text-[#2563EB]">02. Connect</p>
            <h3 className="font-display text-lg font-bold text-slate-900 mt-2">
              Match Courses & Trainers
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Transparent rule-based matching pairs learners with relevant courses and specialist
              trainers based on skill overlap, experience, and subject specialization.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <p className="font-mono-tabular text-sm font-semibold text-[#2563EB]">03. Verify</p>
            <h3 className="font-display text-lg font-bold text-slate-900 mt-2">
              Assess & Certify Mastery
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Learners complete structured lessons, pass timed MCQ quizzes with instant answer
              review, and download verifiable PDF completion certificates.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14213D] tracking-tight">
                Featured Training Programs
              </h2>
              <p className="text-slate-600 mt-2">
                Curated institutional courses mapped directly to measurable skill competencies.
              </p>
            </div>
            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
            >
              View all {approvedCourses.length} courses
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredCourses.map((course) => {
              const enrolledCount = dataset.enrollments.filter((e) => e.courseId === course.id).length;
              return (
                <Link
                  key={course.id}
                  to={`/courses/${course.id}`}
                  className="group bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-[#2563EB] transition-colors flex flex-col"
                >
                  <CourseCover
                    title={course.title}
                    category={course.category}
                    thumbnailUrl={course.thumbnailUrl}
                    accentColor={course.accentColor}
                  />
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{course.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{course.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{course.durationHours}h</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 mt-2 group-hover:text-[#2563EB] transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 line-clamp-2 flex-1">
                      {course.description}
                    </p>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span>{course.trainerName}</span>
                      <span className="tabular-nums">{enrolledCount} enrolled</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Key Features Asymmetric Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14213D] tracking-tight">
            Core Platform Capabilities
          </h2>
          <p className="text-slate-600 mt-2">
            Purpose-built modules tailored for Trainees, Trainers, and Institutional Administrators.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-6 gap-5">
          <div className="md:col-span-3 bg-white border border-slate-200 rounded-xl p-6">
            <Target className="w-5 h-5 text-[#2563EB]" />
            <h3 className="font-display text-lg font-bold text-slate-900 mt-3">
              Competency & Skill Gap Engine
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Visualizes current vs. target proficiency across technical and soft skills, flags
              high-priority gaps, and recommends targeted courses to close them.
            </p>
          </div>

          <div className="md:col-span-3 bg-white border border-slate-200 rounded-xl p-6">
            <UserCheck className="w-5 h-5 text-[#06B6D4]" />
            <h3 className="font-display text-lg font-bold text-slate-900 mt-3">
              Smart Trainer Matching
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Scores and ranks approved trainers against trainee learning requirements using
              transparent skill, category, and experience weights.
            </p>
          </div>

          <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-6">
            <ClipboardCheck className="w-5 h-5 text-[#2563EB]" />
            <h3 className="font-display text-base font-bold text-slate-900 mt-3">
              Timed MCQ Assessments
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Interactive question navigation, countdown timers, automatic grading, and detailed answer reviews.
            </p>
          </div>

          <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-6">
            <Award className="w-5 h-5 text-[#06B6D4]" />
            <h3 className="font-display text-base font-bold text-slate-900 mt-3">
              Verified PDF Certificates
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Automatic issuance upon 100% lesson completion and quiz pass, with public ID verification.
            </p>
          </div>

          <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-6">
            <Bot className="w-5 h-5 text-[#2563EB]" />
            <h3 className="font-display text-base font-bold text-slate-900 mt-3">
              AI Learning Assistant
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Server-proxied AI study partner for concept explanations, learning paths, and practice MCQs.
            </p>
          </div>
        </div>
      </section>

      {/* Trainer Highlights */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14213D] tracking-tight">
                Featured Trainers & Mentors
              </h2>
              <p className="text-slate-600 mt-2">
                Vetted faculty and industry practitioners guiding institutional cohorts.
              </p>
            </div>
            <Link to="/trainers" className="text-sm font-semibold text-[#2563EB] hover:underline">
              Explore Trainer Matcher
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {approvedTrainers.map(({ user, profile }) => (
              <div key={profile.userId} className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-6 flex flex-col">
                <div className="flex items-center gap-4">
                  {user!.avatarUrl ? (
                    <img
                      src={user!.avatarUrl}
                      alt={user!.fullName}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-[#14213D] text-white font-display font-bold flex items-center justify-center shrink-0">
                      {user!.fullName
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-slate-900 truncate">
                      {user!.fullName}
                    </h3>
                    <p className="text-xs text-slate-600 truncate">{profile.headline}</p>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {profile.experienceYears} yrs exp · {profile.rating.toFixed(1)} rating
                    </p>
                  </div>
                </div>
                <p className="text-sm text-slate-600 mt-4 leading-relaxed flex-1">
                  {user!.bio}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-200 text-xs text-slate-500">
                  Expertise: {profile.expertise.slice(0, 4).join(', ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="bg-[#14213D] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Ready to start your skill journey?
            </h2>
            <p className="text-slate-300 mt-2 max-w-xl text-sm sm:text-base">
              Sign in to continue your learning, or register as a learner or trainer in a few minutes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/login"
              className="px-5 py-3 text-sm font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg transition-colors whitespace-nowrap"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-5 py-3 text-sm font-semibold bg-white text-[#14213D] hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
            >
              Register Account
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};
