import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Database, Layers, ShieldCheck, Target, Users } from 'lucide-react';
import { PublicNavbar } from '../../components/common/PublicNavbar';
import { PublicFooter } from '../../components/common/PublicFooter';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-12 w-full">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold text-[#2563EB]">About SKILORA</p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#14213D] tracking-tight mt-2">
            Smart Learning Management & Skill Competency Platform
          </h1>
          <p className="text-slate-600 mt-4 leading-relaxed">
            Designed as a Smart India Hackathon (SIH) Smart Education software solution, SKILORA bridges the gap between institutional curricula and industry skill expectations.
            It unites learners, trainers, and administrators in one measurable competency workflow.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <Users className="w-5 h-5 text-[#2563EB]" />
            <h2 className="font-display text-lg font-bold text-slate-900 mt-3">
              For Trainees & Students
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Track enrolled courses, complete structured lessons, discover exact skill gaps, match
              with specialist trainers, take timed MCQ assessments, and download PDF certificates.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <BookOpen className="w-5 h-5 text-[#06B6D4]" />
            <h2 className="font-display text-lg font-bold text-slate-900 mt-3">
              For Trainers & Mentors
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Author courses, upload PDF/PPT/Video materials, create MCQ quizzes with deadlines,
              monitor enrolled student progress, and publish course announcements.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <ShieldCheck className="w-5 h-5 text-[#2563EB]" />
            <h2 className="font-display text-lg font-bold text-slate-900 mt-3">
              For Administrators
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Vet trainer applications, approve courses, manage account access, analyze institution-wide
              completion and feedback metrics, and broadcast announcements.
            </p>
          </div>
        </div>

        <div className="mt-10 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-[#14213D]">
            System Architecture & Technology Stack
          </h2>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-slate-600">
            <div>
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <Layers className="w-4 h-4 text-[#2563EB]" />
                Frontend Application
              </div>
              <p className="mt-2 leading-relaxed">
                React 19, TypeScript, Vite, Tailwind CSS, React Router, Recharts analytics, Lucide
                icons, and client-side jsPDF certificate export.
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <Database className="w-4 h-4 text-[#06B6D4]" />
                Firebase & Local Persistence
              </div>
              <p className="mt-2 leading-relaxed">
                Structured for Firebase Authentication, Cloud Firestore (15 collections with RBAC
                security rules), and Storage — with automatic local storage fallback when
                cloud credentials are not configured.
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <Target className="w-4 h-4 text-[#2563EB]" />
                AI Learning Assistant
              </div>
              <p className="mt-2 leading-relaxed">
                Express backend endpoint calling <code className="font-mono-tabular">@google/genai</code>{' '}
                using server-only credentials, with a built-in fallback when the service is unavailable.
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap gap-3">
            <Link
              to="/courses"
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg"
            >
              Browse Courses
            </Link>
            <Link
              to="/login"
              className="px-5 py-2.5 text-sm font-semibold text-[#14213D] border border-slate-300 hover:bg-slate-50 rounded-lg"
            >
              Sign In
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
};
