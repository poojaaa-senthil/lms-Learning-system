import { Award, ShieldCheck } from 'lucide-react';
import { formatCertificateDate } from '../../utils/certificate';

export function CertificatePreview({ certificate, compact = false }) {
  if (!certificate) return null;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border-4 border-navy-900 bg-slate-50 text-navy-900 shadow-elevated ${
        compact ? 'p-4' : 'p-6 sm:p-10'
      }`}
    >
      {/* Inner indigo hairline border */}
      <div
        className={`relative rounded-xl border border-brand-500/60 bg-white ${
          compact ? 'px-4 py-5' : 'px-6 py-8 sm:px-10 sm:py-10'
        }`}
      >
        {/* Top Navy & Teal Ribbon */}
        <div className="absolute inset-x-0 top-0 h-2 bg-navy-900" />
        <div className="absolute inset-x-0 top-2 h-1 bg-accent-500" />

        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-3.5 py-1 text-white">
            <Award className={compact ? 'h-3.5 w-3.5 text-accent-300' : 'h-4 w-4 text-accent-300'} />
            <span className={compact ? 'text-[10px] font-bold tracking-wider uppercase' : 'text-xs font-bold tracking-wider uppercase'}>
              LearnSphere
            </span>
          </div>

          <p
            className={`mt-4 font-bold uppercase tracking-[0.2em] text-brand-600 ${
              compact ? 'text-[10px]' : 'text-xs'
            }`}
          >
            Certificate of Completion
          </p>

          <p className={`mt-2 text-slate-500 ${compact ? 'text-[11px]' : 'text-sm'}`}>
            This is proudly presented to
          </p>

          <h3
            className={`mt-2 font-extrabold tracking-tight text-navy-900 ${
              compact ? 'text-xl' : 'text-3xl sm:text-4xl'
            }`}
          >
            {certificate.studentName}
          </h3>

          <div className={`mx-auto mt-2.5 h-0.5 bg-accent-500 ${compact ? 'w-20' : 'w-32'}`} />

          <p className={`mt-3 text-slate-600 ${compact ? 'text-[11px]' : 'text-sm'}`}>
            for successfully completing all lessons and passing the final assessment of
          </p>

          <p
            className={`mx-auto mt-2 max-w-xl font-bold text-navy-800 ${
              compact ? 'text-sm leading-snug line-clamp-2' : 'text-xl sm:text-2xl'
            }`}
          >
            {certificate.courseTitle}
          </p>

          <div className={`mt-4 flex flex-wrap items-center justify-center gap-2 ${compact ? 'text-[10px]' : 'text-xs'}`}>
            <span className="rounded-full bg-brand-50 px-3 py-1 font-semibold text-brand-700">
              Score: {certificate.quizScore}%
            </span>
            <span className="rounded-full bg-accent-50 px-3 py-1 font-semibold text-accent-700">
              {certificate.durationHours} Hours
            </span>
          </div>

          {/* Signature & Seal Row */}
          {!compact && (
            <div className="mt-8 grid grid-cols-3 items-end gap-4 border-t border-slate-100 pt-6">
              <div className="text-center">
                <p className="text-sm font-bold text-navy-900">{certificate.instructorName}</p>
                <div className="mx-auto mt-1 h-px w-28 bg-slate-300" />
                <p className="mt-1 text-[11px] text-slate-500">Course Instructor</p>
              </div>

              <div className="flex flex-col items-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-accent-500 bg-accent-50 text-accent-600">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-accent-700">
                  Verified
                </span>
              </div>

              <div className="text-center">
                <p className="text-sm font-bold text-navy-900">
                  {formatCertificateDate(certificate.issuedAt)}
                </p>
                <div className="mx-auto mt-1 h-px w-28 bg-slate-300" />
                <p className="mt-1 text-[11px] text-slate-500">Date Issued</p>
              </div>
            </div>
          )}

          <p
            className={`font-mono font-semibold text-slate-400 ${
              compact ? 'mt-4 text-[10px]' : 'mt-5 text-xs'
            }`}
          >
            ID: {certificate.certificateId}
          </p>
        </div>
      </div>
    </div>
  );
}
