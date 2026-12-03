import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PublicNavbar } from '../../components/common/PublicNavbar';
import { useAppData } from '../../context/AppDataContext';

export const ForgotPasswordPage: React.FC = () => {
  const { dataset } = useAppData();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const found = dataset.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      setError('No account matches that email address.');
      return;
    }
    navigate(`/reset-password?email=${encodeURIComponent(found.email)}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicNavbar />
      <main className="flex-1 max-w-md mx-auto px-4 py-12 w-full">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-[#14213D]">Forgot Password</h1>
          <p className="text-sm text-slate-600 mt-1">
            Enter your registered email address to proceed to password reset.
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu.in"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
            >
              Continue to Reset Password
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-600">
            <Link to="/login" className="text-[#2563EB] font-semibold hover:underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};
