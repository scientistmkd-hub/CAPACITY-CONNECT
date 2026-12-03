import React from 'react';
import { Link } from 'react-router-dom';

export const PublicFooter: React.FC = () => {
  return (
    <footer className="bg-[#14213D] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <p className="font-display text-lg font-bold text-white">SKILORA</p>
          <p className="text-sm text-sky-300 mt-1">Discover Skills. Build Futures.</p>
          <p className="text-sm text-slate-300 mt-3 max-w-md leading-relaxed">
            A centralized Smart Education platform enabling institutions, trainers, and learners to
            manage training programs, map skill gaps, match mentors, and issue verifiable
            competency certificates.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-white mb-3">Platform</p>
          <ul className="space-y-2 text-sm">
            <li><Link to="/courses" className="hover:text-white transition-colors">Course Catalog</Link></li>
            <li><Link to="/trainers" className="hover:text-white transition-colors">Expert Trainers</Link></li>
            <li><Link to="/verify-certificate" className="hover:text-white transition-colors">Verify Certificate</Link></li>
            <li><Link to="/about" className="hover:text-white transition-colors">About Project</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-white mb-3">Access</p>
          <ul className="space-y-2 text-sm">
            <li><Link to="/login" className="hover:text-white transition-colors">Sign In</Link></li>
            <li><Link to="/register" className="hover:text-white transition-colors">Create Account</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact Support</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span>SKILORA · Smart Education & Skill Development Platform</span>
          <span>© {new Date().getFullYear()} Skilora. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
};
