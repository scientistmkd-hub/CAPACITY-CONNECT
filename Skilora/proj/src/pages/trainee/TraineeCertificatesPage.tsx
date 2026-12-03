import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Download, Eye, ShieldCheck } from 'lucide-react';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { downloadCertificatePdf } from '../../utils/certificatePdf';
import type { Certificate } from '../../types';

export const TraineeCertificatesPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset } = useAppData();
  const [previewCert, setPreviewCert] = useState<Certificate | null>(null);

  if (!currentUser) return null;

  const myCerts = dataset.certificates.filter((c) => c.traineeId === currentUser.id);

  return (
    <DashboardShell
      title="My Certificates"
      subtitle="View, download as PDF, and verify your earned course completion credentials"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <p className="text-sm text-slate-600">
          Certificates are automatically issued when you complete 100% of course lessons and pass
          the associated assessment.
        </p>
        <Link
          to="/verify-certificate"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#14213D] border border-slate-300 bg-white hover:bg-slate-50 rounded-lg"
        >
          <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
          Open Public Verifier
        </Link>
      </div>

      {myCerts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Award className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="font-display text-lg font-bold text-slate-900 mt-3">
            No Certificates Earned Yet
          </p>
          <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
            Complete all lessons in an enrolled course and pass its MCQ quiz to earn your verified
            completion certificate.
          </p>
          <Link
            to="/dashboard/my-courses"
            className="inline-block mt-4 px-5 py-2.5 text-xs font-semibold text-white bg-[#2563EB] rounded-lg"
          >
            Continue My Courses
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {myCerts.map((cert) => (
            <div key={cert.id} className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono-tabular text-xs font-semibold text-[#2563EB]">{cert.id}</p>
                  <h2 className="font-display text-lg font-bold text-[#14213D] mt-1">
                    {cert.courseTitle}
                  </h2>
                </div>
                <Award className="w-6 h-6 text-[#06B6D4] shrink-0" />
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs text-slate-600">
                <div>
                  <p className="text-slate-400">Trainee</p>
                  <p className="font-semibold text-slate-900 mt-0.5">{cert.traineeName}</p>
                </div>
                <div>
                  <p className="text-slate-400">Trainer</p>
                  <p className="font-semibold text-slate-900 mt-0.5">{cert.trainerName}</p>
                </div>
                <div>
                  <p className="text-slate-400">Completion Date</p>
                  <p className="font-mono-tabular font-semibold text-slate-900 mt-0.5">
                    {cert.completionDate}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Assessment Score</p>
                  <p className="font-mono-tabular font-semibold text-emerald-700 mt-0.5">
                    {cert.scorePercent}%
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setPreviewCert(cert)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#14213D] border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  View Certificate
                </button>
                <button
                  type="button"
                  onClick={() => downloadCertificatePdf(cert)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Certificate Preview Modal */}
      {previewCert && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-[#14213D] rounded-xl max-w-2xl w-full p-6 sm:p-10 text-center space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-200 pb-3">
              <span className="font-display font-bold text-[#14213D] text-sm">SKILORA</span>
              <span className="font-mono-tabular">{previewCert.id}</span>
            </div>

            <p className="text-xs font-bold tracking-widest text-[#2563EB] uppercase">
              Certificate of Completion
            </p>
            <p className="text-sm text-slate-600">This certifies that</p>
            <h3 className="font-display text-3xl font-extrabold text-[#14213D]">
              {previewCert.traineeName}
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              has successfully completed all coursework and passed the competency assessment for
            </p>
            <p className="font-display text-xl font-bold text-[#2563EB]">
              {previewCert.courseTitle}
            </p>

            <div className="pt-6 border-t border-slate-200 grid grid-cols-3 gap-4 text-xs">
              <div>
                <p className="font-semibold text-slate-900">{previewCert.trainerName}</p>
                <p className="text-slate-500 mt-0.5">Instructor</p>
              </div>
              <div>
                <p className="font-mono-tabular font-semibold text-slate-900">
                  {previewCert.completionDate}
                </p>
                <p className="text-slate-500 mt-0.5">Completion Date</p>
              </div>
              <div>
                <p className="font-mono-tabular font-semibold text-slate-900">
                  {previewCert.scorePercent}%
                </p>
                <p className="text-slate-500 mt-0.5">Score</p>
              </div>
            </div>

            <div className="pt-4 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => downloadCertificatePdf(previewCert)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#2563EB] rounded-lg cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download PDF
              </button>
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                className="px-5 py-2.5 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
