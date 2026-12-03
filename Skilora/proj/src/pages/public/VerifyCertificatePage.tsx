import React, { useState } from 'react';
import { Award, CheckCircle2, Download, Search, XCircle } from 'lucide-react';
import { PublicNavbar } from '../../components/common/PublicNavbar';
import { PublicFooter } from '../../components/common/PublicFooter';
import { useAppData } from '../../context/AppDataContext';
import { downloadCertificatePdf } from '../../utils/certificatePdf';
import type { Certificate } from '../../types';

export const VerifyCertificatePage: React.FC = () => {
  const { verifyCertificateById } = useAppData();
  const [certId, setCertId] = useState('');
  const [checked, setChecked] = useState(false);
  const [result, setResult] = useState<Certificate | undefined>(undefined);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setChecked(true);
    setResult(verifyCertificateById(certId));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicNavbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="font-display text-3xl font-extrabold text-[#14213D] tracking-tight">
            Certificate Verification Registry
          </h1>
          <p className="text-slate-600 mt-2 text-sm sm:text-base">
            Enter a SKILORA Certificate ID to confirm authenticity, trainee details, and
            completion date.
          </p>
        </div>

        <form
          onSubmit={handleVerify}
          className="mt-8 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-3"
        >
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={certId}
              onChange={(e) => setCertId(e.target.value)}
              placeholder="Enter Certificate ID"
              className="w-full pl-10 pr-4 py-2.5 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer whitespace-nowrap"
          >
            Verify Certificate
          </button>
        </form>

        {checked && (
          <div className="mt-8">
            {result ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
                  <div className="flex items-center gap-2.5 text-emerald-700">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="text-sm font-semibold">Verified Authentic Credential</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadCertificatePdf(result)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#14213D] hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download PDF
                  </button>
                </div>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Trainee Name</p>
                    <p className="font-display text-lg font-bold text-[#14213D] mt-0.5">
                      {result.traineeName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Certificate ID</p>
                    <p className="font-mono-tabular text-base font-semibold text-slate-900 mt-0.5">
                      {result.id}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-xs text-slate-500">Completed Course</p>
                    <p className="font-semibold text-slate-900 mt-0.5">{result.courseTitle}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Course Trainer</p>
                    <p className="font-medium text-slate-800 mt-0.5">{result.trainerName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Completion Date & Assessment Score</p>
                    <p className="font-medium text-slate-800 mt-0.5 tabular-nums">
                      {result.completionDate} · {result.scorePercent}%
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
                  <Award className="w-4 h-4 text-[#06B6D4]" />
                  <span>Issued by {result.platformName}</span>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
                <XCircle className="w-8 h-8 text-rose-600 mx-auto" />
                <p className="font-display text-base font-bold text-slate-900 mt-2">
                  No Certificate Found
                </p>
                <p className="text-sm text-slate-600 mt-1">
                  Please check the Certificate ID spelling and try again.
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      <PublicFooter />
    </div>
  );
};
