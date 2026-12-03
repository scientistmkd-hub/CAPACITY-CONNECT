import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { PublicNavbar } from '../../components/common/PublicNavbar';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const performLogin = (loginEmail: string, loginPass: string) => {
    setError('');
    if (!loginEmail.trim() || !loginPass) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    const result = login(loginEmail, loginPass);
    setLoading(false);

    if (!result.ok || !result.user) {
      setError(result.error || 'Unable to sign in.');
      return;
    }

    showToast('Welcome Back', `Signed in as ${result.user.fullName} (${result.user.role}).`);
    if (fromPath) {
      navigate(fromPath, { replace: true });
      return;
    }
    const roleHome =
      result.user.role === 'admin'
        ? '/admin'
        : result.user.role === 'trainer'
          ? '/trainer'
          : '/dashboard';
    navigate(roleHome, { replace: true });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin(email, password);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicNavbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <h1 className="font-display text-2xl font-extrabold text-[#14213D]">
            Sign In to SKILORA
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Access your Trainee, Trainer, or Administrator portal.
          </p>

          {error && (
            <div className="mt-4 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@institution.edu.in"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">Password</label>
                <Link to="/forgot-password" className="text-xs font-medium text-[#2563EB] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-11 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600 text-center">
            New learner or instructor?{' '}
            <Link to="/register" className="font-semibold text-[#2563EB] hover:underline">
              Create an account
            </Link>
          </p>
        </div>

        {/* Role overview */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <p className="text-xs font-semibold text-[#2563EB] uppercase tracking-wider">
            One platform, three roles
          </p>
          <h2 className="font-display text-lg font-bold text-[#14213D] mt-1">
            What you can do after signing in
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600 leading-relaxed">
            <li>
              <strong className="text-[#14213D]">Learners:</strong> track course progress, analyse skill gaps,
              find matching trainers, take timed assessments, and download verifiable certificates.
            </li>
            <li>
              <strong className="text-[#14213D]">Trainers:</strong> publish courses and materials, build quizzes,
              and monitor student performance.
            </li>
            <li>
              <strong className="text-[#14213D]">Administrators:</strong> approve trainers and courses, manage users,
              and review platform reports.
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
};
