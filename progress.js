/**
 * Pure calculation utilities for course progress, completion stats,
 * quiz grading, certificate eligibility, and analytics aggregations.
 */

export function getCourseProgress(course, completedLessonIds = []) {
  if (!course || !course.lessons || course.lessons.length === 0) {
    return {
      completedCount: 0,
      totalCount: 0,
      pendingCount: 0,
      percentage: 0,
      completedHours: 0,
      totalHours: course?.durationHours || 0,
      isCompleted: false,
    };
  }

  const validLessonIds = new Set(course.lessons.map((l) => l.id));
  const completedLessons = course.lessons.filter(
    (lesson) => completedLessonIds.includes(lesson.id) && validLessonIds.has(lesson.id)
  );

  const completedCount = completedLessons.length;
  const totalCount = course.lessons.length;
  const pendingCount = totalCount - completedCount;
  const percentage = Math.round((completedCount / totalCount) * 100);
  const completedMinutes = completedLessons.reduce((sum, l) => sum + (l.durationMin || 0), 0);
  const totalMinutes = course.lessons.reduce((sum, l) => sum + (l.durationMin || 0), 0);

  return {
    completedCount,
    totalCount,
    pendingCount,
    percentage,
    completedHours: Number((completedMinutes / 60).toFixed(1)),
    totalHours: Number((totalMinutes / 60).toFixed(1)),
    isCompleted: completedCount === totalCount && totalCount > 0,
  };
}

export function getNextIncompleteLesson(course, completedLessonIds = []) {
  if (!course?.lessons?.length) return null;
  return course.lessons.find((lesson) => !completedLessonIds.includes(lesson.id)) || null;
}

export function evaluateQuizAttempt(quiz, selectedAnswers = {}) {
  if (!quiz?.questions?.length) {
    return { score: 0, total: 0, percentage: 0, passed: false, breakdown: [] };
  }

  let score = 0;
  const breakdown = quiz.questions.map((q) => {
    const selectedIndex =
      selectedAnswers[q.id] !== undefined ? Number(selectedAnswers[q.id]) : null;
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) score += 1;
    return {
      questionId: q.id,
      question: q.question,
      options: q.options,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const total = quiz.questions.length;
  const percentage = Math.round((score / total) * 100);
  const passThreshold = quiz.passPercentage ?? 70;
  return {
    score,
    total,
    percentage,
    passed: percentage >= passThreshold,
    passThreshold,
    breakdown,
  };
}

export function getBestQuizAttempt(attempts = []) {
  if (!attempts || attempts.length === 0) return null;
  return attempts.reduce((best, current) => {
    if (!best) return current;
    if (current.percentage > best.percentage) return current;
    if (current.percentage === best.percentage && current.passed && !best.passed) return current;
    return best;
  }, null);
}

export function evaluateCertificateEligibility(
  course,
  completedLessonIds = [],
  courseQuizAttempts = [],
  issuedCertificate = null
) {
  const progress = getCourseProgress(course, completedLessonIds);
  const bestAttempt = getBestQuizAttempt(courseQuizAttempts);
  const lessonsCompleted = progress.isCompleted;
  const quizPassed = Boolean(bestAttempt?.passed);
  const isEligible = lessonsCompleted && quizPassed;

  return {
    lessonsCompleted,
    quizPassed,
    isEligible,
    bestScore: bestAttempt?.percentage ?? null,
    attemptsCount: courseQuizAttempts.length,
    completedCount: progress.completedCount,
    totalCount: progress.totalCount,
    pendingCount: progress.pendingCount,
    certificate: issuedCertificate || null,
  };
}

export function computeOverallStats(
  enrolledCourses = [],
  progressMap = {},
  quizAttemptsMap = {},
  certificatesMap = {}
) {
  let totalQuizAttempts = 0;
  let quizzesPassed = 0;
  let bestScoreSum = 0;
  let coursesWithAttempts = 0;
  let certificatesEarned = 0;
  let certificatesEligible = 0;

  if (enrolledCourses.length === 0) {
    return {
      totalEnrolled: 0,
      completedCourses: 0,
      inProgressCourses: 0,
      notStartedCourses: 0,
      totalLessons: 0,
      completedLessons: 0,
      pendingLessons: 0,
      learningHours: 0,
      overallPercentage: 0,
      totalQuizAttempts: 0,
      quizzesPassed: 0,
      averageQuizScore: 0,
      certificatesEarned: Object.keys(certificatesMap || {}).length,
      certificatesEligible: 0,
    };
  }

  let completedCourses = 0;
  let inProgressCourses = 0;
  let notStartedCourses = 0;
  let totalLessons = 0;
  let completedLessons = 0;
  let learningMinutes = 0;
  let sumPercentage = 0;

  enrolledCourses.forEach((course) => {
    const completedIds = progressMap[course.id] || [];
    const stats = getCourseProgress(course, completedIds);
    const attempts = quizAttemptsMap[course.id] || [];
    const best = getBestQuizAttempt(attempts);
    const cert = certificatesMap[course.id] || null;

    totalLessons += stats.totalCount;
    completedLessons += stats.completedCount;
    sumPercentage += stats.percentage;

    course.lessons.forEach((lesson) => {
      if (completedIds.includes(lesson.id)) {
        learningMinutes += lesson.durationMin || 0;
      }
    });

    if (stats.isCompleted) completedCourses += 1;
    else if (stats.completedCount > 0) inProgressCourses += 1;
    else notStartedCourses += 1;

    if (attempts.length > 0) {
      totalQuizAttempts += attempts.length;
      coursesWithAttempts += 1;
      bestScoreSum += best?.percentage || 0;
      if (best?.passed) quizzesPassed += 1;
    }

    if (cert) {
      certificatesEarned += 1;
    } else if (stats.isCompleted && best?.passed) {
      certificatesEligible += 1;
    }
  });

  return {
    totalEnrolled: enrolledCourses.length,
    completedCourses,
    inProgressCourses,
    notStartedCourses,
    totalLessons,
    completedLessons,
    pendingLessons: totalLessons - completedLessons,
    learningHours: Number((learningMinutes / 60).toFixed(1)),
    overallPercentage: Math.round(sumPercentage / enrolledCourses.length),
    totalQuizAttempts,
    quizzesPassed,
    averageQuizScore: coursesWithAttempts > 0 ? Math.round(bestScoreSum / coursesWithAttempts) : 0,
    certificatesEarned,
    certificatesEligible,
  };
}

export function formatPlaybackTime(seconds = 0) {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
