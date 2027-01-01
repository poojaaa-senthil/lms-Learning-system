import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  Award,
  Download,
  Eye,
  CheckCircle2,
  Circle,
  Play,
  ClipboardCheck,
  X,
  Compass,
  Sparkles,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { useToast } from '../context/ToastContext';
import { CertificatePreview } from '../components/certificates/CertificatePreview';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { ProgressBar } from '../components/common/ProgressBar';
import { EmptyState } from '../components/common/EmptyState';
import { StatCard } from '../components/common/StatCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { downloadCertificatePdf, formatCertificateDate } from '../utils/certificate';

export function CertificatesPage() {
  useDocumentTitle('My Certificates');
  const { addToast } = useToast();
  const {
    enrolledCourses,
    issuedCertificates,
    issueCertificate,
    stats,
  } = useLearning();

  const [previewCert, setPreviewCert] = useState(null);

  useEffect(() => {
    if (!previewCert) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setPreviewCert(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [previewCert]);

  const handleDownload = (cert) => {
    downloadCertificatePdf(cert);
    addToast(`Downloaded certificate PDF (${cert.certificateId}).`, 'success');
  };

  const handleGenerate = (courseId) => {
    const cert = issueCertificate(courseId);
    if (cert) {
      setPreviewCert(cert);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Achievements
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl dark:text-white">
            My Certificates
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Complete all lessons and pass the course assessment (70%+) to earn a verified PDF
            certificate.
          </p>
        </div>
        <Link to="/my-learning">
          <Button variant="outline" size="sm">
            Go to My Learning
          </Button>
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Certificates Earned"
          value={stats.certificatesEarned}
          subtext="Issued & ready to download"
          icon={Award}
          tone="teal"
        />
        <StatCard
          label="Ready to Claim"
          value={stats.certificatesEligible}
          subtext="Requirements satisfied"
          icon={Sparkles}
          tone="brand"
        />
        <StatCard
          label="Assessments Passed"
          value={stats.quizzesPassed}
          subtext={`Avg best score: ${stats.averageQuizScore}%`}
          icon={ClipboardCheck}
          tone="navy"
        />
      </div>

      {/* Earned Certificates Section */}
      <section className="space-y-4">
        <h2 className="text-base font-bold text-navy-900 dark:text-white">
          Earned Certificates ({issuedCertificates.length})
        </h2>

        {issuedCertificates.length === 0 ? (
          <EmptyState
            icon={Award}
            title="No certificates issued yet"
            description="Complete all lessons and pass the quiz for any enrolled course to generate your first downloadable certificate."
            action={
              <Link to={enrolledCourses.length > 0 ? '/my-learning' : '/courses'}>
                <Button variant="primary">
                  <Compass className="h-4 w-4" />
                  {enrolledCourses.length > 0 ? 'Continue Learning' : 'Explore Courses'}
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {issuedCertificates.map((cert) => (
              <div key={cert.certificateId} className="surface-card overflow-hidden p-5">
                <CertificatePreview certificate={cert} compact />

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    <p className="font-semibold text-navy-900 dark:text-white">
                      Issued {formatCertificateDate(cert.issuedAt)}
                    </p>
                    <p className="font-mono text-[11px]">{cert.certificateId}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setPreviewCert(cert)}>
                      <Eye className="h-3.5 w-3.5" /> Preview
                    </Button>
                    <Button variant="accent" size="sm" onClick={() => handleDownload(cert)}>
                      <Download className="h-3.5 w-3.5" /> Download PDF
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Eligibility Checklist for Enrolled Courses */}
      <section className="space-y-4">
        <h2 className="text-base font-bold text-navy-900 dark:text-white">
          Certificate Eligibility Status
        </h2>

        {enrolledCourses.length === 0 ? (
          <div className="surface-card p-6 text-center text-sm text-slate-500">
            Enroll in courses to track your certificate eligibility checklist here.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {enrolledCourses.map((course) => {
              const e = course.certificateEligibility;
              return (
                <div key={course.id} className="surface-card p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-brand-600 dark:text-brand-400">
                          {course.category}
                        </p>
                        <h3 className="mt-0.5 text-base font-bold text-navy-900 dark:text-white">
                          {course.title}
                        </h3>
                      </div>
                      <Badge
                        tone={
                          e.certificate
                            ? 'teal'
                            : e.isEligible
                            ? 'brand'
                            : 'slate'
                        }
                      >
                        {e.certificate
                          ? 'Earned'
                          : e.isEligible
                          ? 'Eligible'
                          : 'Locked'}
                      </Badge>
                    </div>

                    <div className="mt-4 space-y-2.5 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                            {e.lessonsCompleted ? (
                              <CheckCircle2 className="h-4 w-4 text-accent-600 dark:text-accent-400" />
                            ) : (
                              <Circle className="h-4 w-4 text-slate-300 dark:text-navy-600" />
                            )}
                            Complete all lessons
                          </span>
                          <span className="font-bold tabular-nums text-navy-900 dark:text-white">
                            {e.completedCount}/{e.totalCount}
                          </span>
                        </div>
                        <ProgressBar value={course.progressStats.percentage} size="sm" />
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                          {e.quizPassed ? (
                            <CheckCircle2 className="h-4 w-4 text-accent-600 dark:text-accent-400" />
                          ) : (
                            <Circle className="h-4 w-4 text-slate-300 dark:text-navy-600" />
                          )}
                          Pass final quiz (70%+)
                        </span>
                        <span
                          className={`font-bold tabular-nums ${
                            e.quizPassed
                              ? 'text-accent-600 dark:text-accent-400'
                              : e.bestScore !== null
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {e.bestScore !== null ? `Best: ${e.bestScore}%` : 'Not attempted'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-navy-800">
                    {e.certificate ? (
                      <>
                        <Button size="sm" variant="outline" onClick={() => setPreviewCert(e.certificate)}>
                          <Eye className="h-3.5 w-3.5" /> Preview
                        </Button>
                        <Button size="sm" variant="accent" onClick={() => handleDownload(e.certificate)}>
                          <Download className="h-3.5 w-3.5" /> Download PDF
                        </Button>
                      </>
                    ) : e.isEligible ? (
                      <Button size="sm" variant="primary" onClick={() => handleGenerate(course.id)}>
                        <Award className="h-3.5 w-3.5" /> Generate Certificate
                      </Button>
                    ) : (
                      <>
                        {!e.lessonsCompleted && (
                          <Link to={`/learn/${course.id}`}>
                            <Button size="sm" variant="outline">
                              <Play className="h-3.5 w-3.5" /> Resume Lessons
                            </Button>
                          </Link>
                        )}
                        {!e.quizPassed && (
                          <Link to={`/courses/${course.id}/quiz`}>
                            <Button size="sm" variant="primary">
                              <ClipboardCheck className="h-3.5 w-3.5" />
                              {e.attemptsCount > 0 ? 'Retake Quiz' : 'Take Quiz'}
                            </Button>
                          </Link>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Certificate Full Preview Modal rendered in portal above page stacking context */}
      {previewCert &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-950/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="certificate-preview-title"
            onClick={() => setPreviewCert(null)}
          >
            <div
              className="w-full max-w-4xl max-h-[92vh] overflow-y-auto space-y-4 rounded-3xl bg-white p-4 sm:p-6 shadow-elevated dark:bg-navy-900 animate-fade-in"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3
                    id="certificate-preview-title"
                    className="text-base font-bold text-navy-900 dark:text-white"
                  >
                    Certificate Preview
                  </h3>
                  <p className="font-mono text-xs text-slate-500">{previewCert.certificateId}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="accent" onClick={() => handleDownload(previewCert)}>
                    <Download className="h-4 w-4" /> Download PDF
                  </Button>
                  <button
                    type="button"
                    onClick={() => setPreviewCert(null)}
                    className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-navy-800"
                    aria-label="Close certificate preview"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <CertificatePreview certificate={previewCert} />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
