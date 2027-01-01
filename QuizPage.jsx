import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  RotateCcw,
  Award,
  AlertTriangle,
  History,
  Play,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { ProgressBar } from '../components/common/ProgressBar';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { EmptyState } from '../components/common/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { evaluateQuizAttempt, formatPlaybackTime } from '../utils/progress';
import { formatRelativeDate } from '../utils/formatters';

export function QuizPage() {
  const { courseId } = useParams();
  const {
    getCourseById,
    getQuizByCourseId,
    quizAttemptsMap,
    submitQuizAttempt,
    getCertificateEligibility,
  } = useLearning();

  const course = getCourseById(courseId);
  const quiz = getQuizByCourseId(courseId);
  const attempts = quizAttemptsMap[courseId] || [];
  const eligibility = getCertificateEligibility(courseId);

  useDocumentTitle(quiz ? `${quiz.title}` : 'Course Quiz');

  // phases: 'intro' | 'active' | 'result'
  const [phase, setPhase] = useState('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(quiz?.timeLimitSeconds || 300);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  const timerRef = useRef(null);
  const startedAtRef = useRef(null);
  const answersRef = useRef(answers);
  const hasSubmittedRef = useRef(false);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const finalizeQuiz = useCallback(
    (finalAnswers) => {
      if (hasSubmittedRef.current || !quiz) return;
      hasSubmittedRef.current = true;
      stopTimer();
      setShowSubmitModal(false);

      const elapsedSec = startedAtRef.current
        ? Math.min(quiz.timeLimitSeconds, Math.round((Date.now() - startedAtRef.current) / 1000))
        : 0;

      const res = submitQuizAttempt(courseId, {
        answers: finalAnswers,
        timeTakenSec: elapsedSec,
      });

      if (res) {
        setLastResult(res.evaluated);
        setPhase('result');
      }
    },
    [quiz, courseId, submitQuizAttempt, stopTimer]
  );

  // Countdown timer lifecycle with strict cleanup
  useEffect(() => {
    if (phase !== 'active' || !quiz) {
      stopTimer();
      return;
    }

    timerRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          stopTimer();
          window.setTimeout(() => finalizeQuiz(answersRef.current), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => stopTimer();
  }, [phase, quiz, stopTimer, finalizeQuiz]);

  // Extra safety cleanup on unmount
  useEffect(() => {
    return () => stopTimer();
  }, [stopTimer]);

  if (!course || !quiz) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={ClipboardCheck}
          title="Assessment not found"
          description="No quiz is available for this course yet."
          action={
            <Link to="/my-learning">
              <Button variant="primary">Back to My Learning</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const startQuiz = () => {
    hasSubmittedRef.current = false;
    startedAtRef.current = Date.now();
    setAnswers({});
    setCurrentIndex(0);
    setSecondsLeft(quiz.timeLimitSeconds);
    setLastResult(null);
    setPhase('active');
  };

  const reviewPastAttempt = (attempt) => {
    const evaluated = evaluateQuizAttempt(quiz, attempt.answers || {});
    setLastResult(evaluated);
    setPhase('result');
  };

  const currentQuestion = quiz.questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = quiz.questions.length - answeredCount;
  const isLowTime = secondsLeft <= 60;

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/courses/${course.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to {course.title}
        </Link>
        {phase === 'active' && (
          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold tabular-nums ${
              isLowTime
                ? 'border-rose-300 bg-rose-50 text-rose-700 animate-pulse dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300'
                : 'border-slate-200 bg-white text-navy-900 dark:border-navy-700 dark:bg-navy-900 dark:text-white'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            {formatPlaybackTime(secondsLeft)} left
          </div>
        )}
      </div>

      {/* INTRO PHASE */}
      {phase === 'intro' && (
        <div className="space-y-6">
          <div className="surface-card overflow-hidden">
            <div className="banner-glow p-6 text-white sm:p-8">
              <Badge className="border-accent-400/30 bg-accent-500/20 text-accent-200">
                Course Assessment
              </Badge>
              <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{quiz.title}</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-300">{quiz.description}</p>
            </div>

            <div className="p-6 sm:p-8">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="surface-muted p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Questions
                  </p>
                  <p className="mt-1 text-2xl font-bold text-navy-900 dark:text-white tabular-nums">
                    {quiz.questions.length} MCQs
                  </p>
                </div>
                <div className="surface-muted p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Time Limit
                  </p>
                  <p className="mt-1 text-2xl font-bold text-navy-900 dark:text-white tabular-nums">
                    {Math.round(quiz.timeLimitSeconds / 60)} min
                  </p>
                </div>
                <div className="surface-muted p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Pass Score
                  </p>
                  <p className="mt-1 text-2xl font-bold text-accent-600 dark:text-accent-400 tabular-nums">
                    {quiz.passPercentage}%
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button size="lg" variant="primary" onClick={startQuiz}>
                  <Play className="h-4 w-4 fill-current" />
                  {attempts.length > 0 ? 'Retake Quiz' : 'Start Quiz'}
                </Button>
                <Link to={`/learn/${course.id}`}>
                  <Button size="lg" variant="outline">
                    Review Video Lessons
                  </Button>
                </Link>
                {eligibility.certificate && (
                  <Link to="/certificates">
                    <Button size="lg" variant="accent">
                      <Award className="h-4 w-4" /> View Certificate
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Attempt History */}
          {attempts.length > 0 && (
            <div className="surface-card p-6">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                <h2 className="text-base font-bold text-navy-900 dark:text-white">
                  Attempt History ({attempts.length})
                </h2>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500 dark:border-navy-800 dark:text-slate-400">
                      <th className="pb-2.5 font-semibold">Date</th>
                      <th className="pb-2.5 font-semibold">Score</th>
                      <th className="pb-2.5 font-semibold">Time</th>
                      <th className="pb-2.5 font-semibold">Status</th>
                      <th className="pb-2.5 text-right font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-navy-800">
                    {attempts.map((a) => (
                      <tr key={a.id} className="text-xs sm:text-sm">
                        <td className="py-3 text-slate-600 dark:text-slate-300">
                          {formatRelativeDate(a.completedAt)}
                        </td>
                        <td className="py-3 font-bold text-navy-900 dark:text-white tabular-nums">
                          {a.score}/{a.total} ({a.percentage}%)
                        </td>
                        <td className="py-3 text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatPlaybackTime(a.timeTakenSec)}
                        </td>
                        <td className="py-3">
                          <Badge tone={a.passed ? 'teal' : 'rose'}>
                            {a.passed ? 'Passed' : 'Failed'}
                          </Badge>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => reviewPastAttempt(a)}
                            className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
                          >
                            Review Answers
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ACTIVE QUIZ PHASE */}
      {phase === 'active' && currentQuestion && (
        <div className="space-y-5">
          {/* Question progress & navigator */}
          <div className="surface-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-navy-900 dark:text-white">
                Question {currentIndex + 1} of {quiz.questions.length}
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                {answeredCount} of {quiz.questions.length} answered
              </span>
            </div>
            <ProgressBar
              value={Math.round((answeredCount / quiz.questions.length) * 100)}
              size="sm"
              className="mt-2.5"
            />

            <div className="mt-4 flex flex-wrap gap-2">
              {quiz.questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isAnswered = answers[q.id] !== undefined;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold tabular-nums transition-all ${
                      isCurrent
                        ? 'bg-brand-600 text-white shadow-sm ring-2 ring-brand-500/30'
                        : isAnswered
                        ? 'bg-accent-50 text-accent-700 border border-accent-200 dark:bg-accent-500/15 dark:text-accent-300 dark:border-accent-500/30'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-navy-800 dark:text-slate-300'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Current Question Card */}
          <div className="surface-card p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Question {currentIndex + 1}
            </p>
            <h2 className="mt-2 text-lg font-bold leading-snug text-navy-900 sm:text-xl dark:text-white">
              {currentQuestion.question}
            </h2>

            <div className="mt-6 space-y-3">
              {currentQuestion.options.map((option, optIdx) => {
                const selected = answers[currentQuestion.id] === optIdx;
                const letter = String.fromCharCode(65 + optIdx);
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({
                        ...prev,
                        [currentQuestion.id]: optIdx,
                      }))
                    }
                    className={`flex w-full items-center gap-3.5 rounded-2xl border p-4 text-left text-sm transition-all ${
                      selected
                        ? 'border-brand-600 bg-brand-50/70 text-navy-900 ring-2 ring-brand-500/20 dark:border-brand-500 dark:bg-brand-500/15 dark:text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-navy-700 dark:bg-navy-900 dark:text-slate-200 dark:hover:bg-navy-800'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                        selected
                          ? 'bg-brand-600 text-white'
                          : 'bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-300'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="font-medium leading-snug">{option}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-navy-800">
              <Button
                variant="outline"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>

              <div className="flex items-center gap-2.5">
                {currentIndex < quiz.questions.length - 1 ? (
                  <Button
                    variant="secondary"
                    onClick={() =>
                      setCurrentIndex((prev) => Math.min(quiz.questions.length - 1, prev + 1))
                    }
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </Button>
                ) : null}

                <Button variant="accent" onClick={() => setShowSubmitModal(true)}>
                  <ClipboardCheck className="h-4 w-4" /> Submit Quiz
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RESULT & REVIEW PHASE */}
      {phase === 'result' && lastResult && (
        <div className="space-y-6">
          <div
            className={`surface-card overflow-hidden border-2 ${
              lastResult.passed
                ? 'border-accent-500/60'
                : 'border-rose-400/60'
            }`}
          >
            <div
              className={`p-6 text-white sm:p-8 ${
                lastResult.passed ? 'banner-glow' : 'bg-gradient-to-br from-[#2D1120] via-[#1F1226] to-[#10172A]'
              }`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <Badge
                    className={
                      lastResult.passed
                        ? 'border-accent-400/40 bg-accent-500/20 text-accent-200'
                        : 'border-rose-400/40 bg-rose-500/20 text-rose-200'
                    }
                  >
                    {lastResult.passed ? 'Assessment Passed' : 'Not Passed Yet'}
                  </Badge>
                  <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
                    You scored {lastResult.percentage}% ({lastResult.score}/{lastResult.total})
                  </h1>
                  <p className="mt-1.5 text-sm text-slate-300">
                    Pass threshold: {lastResult.passThreshold}% ·{' '}
                    {lastResult.passed
                      ? 'Great job! Your score has been saved to your learning profile.'
                      : 'Review the explanations below and retake whenever you are ready.'}
                  </p>
                </div>

                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                  {lastResult.passed ? (
                    <CheckCircle2 className="h-10 w-10 text-accent-300" />
                  ) : (
                    <AlertTriangle className="h-10 w-10 text-rose-300" />
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 p-6">
              <Button variant="primary" onClick={startQuiz}>
                <RotateCcw className="h-4 w-4" /> Retake Quiz
              </Button>
              <Button variant="outline" onClick={() => setPhase('intro')}>
                View History
              </Button>
              {eligibility.isEligible || eligibility.certificate ? (
                <Link to="/certificates">
                  <Button variant="accent">
                    <Award className="h-4 w-4" />
                    {eligibility.certificate ? 'View Certificate' : 'Generate Certificate'}
                  </Button>
                </Link>
              ) : (
                <Link to={`/learn/${course.id}`}>
                  <Button variant="outline">
                    Complete Remaining Lessons ({eligibility.pendingCount} left)
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Detailed Answer Review */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-navy-900 dark:text-white">Answer Review</h2>
            {lastResult.breakdown.map((item, idx) => (
              <div key={item.questionId} className="surface-card p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-bold text-navy-900 dark:text-white">
                    {idx + 1}. {item.question}
                  </p>
                  {item.isCorrect ? (
                    <Badge tone="teal" className="shrink-0">
                      <CheckCircle2 className="h-3 w-3" /> Correct
                    </Badge>
                  ) : (
                    <Badge tone="rose" className="shrink-0">
                      <XCircle className="h-3 w-3" /> Incorrect
                    </Badge>
                  )}
                </div>

                <div className="mt-4 space-y-2">
                  {item.options.map((opt, optIdx) => {
                    const isCorrectOpt = optIdx === item.correctIndex;
                    const isSelectedOpt = optIdx === item.selectedIndex;
                    let cls =
                      'border-slate-200 bg-slate-50/50 text-slate-600 dark:border-navy-800 dark:bg-navy-800/40 dark:text-slate-300';
                    if (isCorrectOpt) {
                      cls =
                        'border-accent-400 bg-accent-50 text-accent-900 dark:border-accent-500/50 dark:bg-accent-500/15 dark:text-accent-200';
                    } else if (isSelectedOpt && !isCorrectOpt) {
                      cls =
                        'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/50 dark:bg-rose-500/15 dark:text-rose-200';
                    }

                    return (
                      <div
                        key={optIdx}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm ${cls}`}
                      >
                        <span className="font-medium">
                          {String.fromCharCode(65 + optIdx)}. {opt}
                        </span>
                        {isCorrectOpt && (
                          <span className="shrink-0 text-[11px] font-bold">Correct Answer</span>
                        )}
                        {isSelectedOpt && !isCorrectOpt && (
                          <span className="shrink-0 text-[11px] font-bold">Your Choice</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-navy-800/70 dark:text-slate-300">
                  <strong className="text-navy-900 dark:text-white">Explanation:</strong>{' '}
                  {item.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={showSubmitModal}
        title="Submit your assessment?"
        message={
          unansweredCount > 0
            ? `You have ${unansweredCount} unanswered question(s). Submitting now will grade unanswered questions as incorrect.`
            : 'All questions have been answered. Are you ready to submit and view your score?'
        }
        confirmLabel="Submit Quiz"
        variant="primary"
        onConfirm={() => finalizeQuiz(answers)}
        onCancel={() => setShowSubmitModal(false)}
      />
    </div>
  );
}
