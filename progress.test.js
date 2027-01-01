import { describe, it, expect } from 'vitest';
import courses from '../data/courses.json';
import quizzes from '../data/quizzes.json';
import {
  getCourseProgress,
  getNextIncompleteLesson,
  evaluateQuizAttempt,
  getBestQuizAttempt,
  evaluateCertificateEligibility,
  computeOverallStats,
  formatPlaybackTime,
} from '../utils/progress';

describe('Course Progress Calculations', () => {
  const reactCourse = courses.find((c) => c.id === 'react-architecture-mastery');

  it('calculates 4/10 completed lessons as exactly 40% with 6 pending', () => {
    const result = getCourseProgress(reactCourse, ['r-1', 'r-2', 'r-3', 'r-4']);
    expect(result.completedCount).toBe(4);
    expect(result.totalCount).toBe(10);
    expect(result.pendingCount).toBe(6);
    expect(result.percentage).toBe(40);
    expect(result.isCompleted).toBe(false);
  });

  it('ignores invalid lesson IDs and marks 100% completed correctly', () => {
    const allIds = reactCourse.lessons.map((l) => l.id);
    const result = getCourseProgress(reactCourse, [...allIds, 'non-existent-id']);
    expect(result.completedCount).toBe(10);
    expect(result.percentage).toBe(100);
    expect(result.isCompleted).toBe(true);
  });

  it('returns the next incomplete lesson in curriculum order', () => {
    const next = getNextIncompleteLesson(reactCourse, ['r-1', 'r-2', 'r-3', 'r-4']);
    expect(next?.id).toBe('r-5');
  });

  it('handles empty course gracefully', () => {
    const result = getCourseProgress({ lessons: [] }, []);
    expect(result.percentage).toBe(0);
    expect(result.isCompleted).toBe(false);
  });
});

describe('Quiz Grading Engine', () => {
  const reactQuiz = quizzes.find((q) => q.courseId === 'react-architecture-mastery');

  it('ensures every course has a matching 5-question MCQ quiz with 4 options each', () => {
    expect(quizzes.length).toBe(courses.length);
    courses.forEach((course) => {
      const q = quizzes.find((item) => item.courseId === course.id);
      expect(q).toBeDefined();
      expect(q.questions.length).toBe(5);
      q.questions.forEach((item) => {
        expect(item.options).toHaveLength(4);
        expect(item.correctIndex).toBeGreaterThanOrEqual(0);
        expect(item.correctIndex).toBeLessThanOrEqual(3);
      });
    });
  });

  it('grades a passing attempt accurately (>= 70%)', () => {
    const res = evaluateQuizAttempt(reactQuiz, {
      'rq-1': 1,
      'rq-2': 2,
      'rq-3': 0,
      'rq-4': 1,
      'rq-5': 0,
    });
    expect(res.score).toBe(4);
    expect(res.total).toBe(5);
    expect(res.percentage).toBe(80);
    expect(res.passed).toBe(true);
    expect(res.breakdown[4].isCorrect).toBe(false);
  });

  it('grades a failing attempt and unanswered questions properly', () => {
    const res = evaluateQuizAttempt(reactQuiz, { 'rq-1': 1 });
    expect(res.score).toBe(1);
    expect(res.percentage).toBe(20);
    expect(res.passed).toBe(false);
    expect(res.breakdown[3].selectedIndex).toBeNull();
  });

  it('selects the highest scoring attempt as best', () => {
    const best = getBestQuizAttempt([
      { id: 'a1', percentage: 40, passed: false },
      { id: 'a2', percentage: 100, passed: true },
      { id: 'a3', percentage: 80, passed: true },
    ]);
    expect(best.id).toBe('a2');
  });
});

describe('Certificate Eligibility & Overall Stats', () => {
  const uiux = courses.find((c) => c.id === 'ui-ux-design-systems');
  const allUiuxLessons = uiux.lessons.map((l) => l.id);

  it('requires BOTH 100% lessons completed AND quiz passed', () => {
    expect(
      evaluateCertificateEligibility(uiux, allUiuxLessons.slice(0, 7), [{ percentage: 100, passed: true }])
        .isEligible
    ).toBe(false);

    expect(
      evaluateCertificateEligibility(uiux, allUiuxLessons, [{ percentage: 60, passed: false }])
        .isEligible
    ).toBe(false);

    const eligible = evaluateCertificateEligibility(uiux, allUiuxLessons, [
      { percentage: 80, passed: true },
    ]);
    expect(eligible.isEligible).toBe(true);
    expect(eligible.bestScore).toBe(80);
  });

  it('aggregates overall stats including quiz averages and certificates', () => {
    const react = courses.find((c) => c.id === 'react-architecture-mastery');
    const stats = computeOverallStats(
      [react, uiux],
      { 'react-architecture-mastery': ['r-1', 'r-2', 'r-3', 'r-4'], 'ui-ux-design-systems': allUiuxLessons },
      { 'ui-ux-design-systems': [{ percentage: 80, passed: true }] },
      { 'ui-ux-design-systems': { certificateId: 'LS-2026-UI84-K7P2' } }
    );
    expect(stats.totalEnrolled).toBe(2);
    expect(stats.completedCourses).toBe(1);
    expect(stats.overallPercentage).toBe(70);
    expect(stats.quizzesPassed).toBe(1);
    expect(stats.averageQuizScore).toBe(80);
    expect(stats.certificatesEarned).toBe(1);
  });

  it('formats playback timestamps safely', () => {
    expect(formatPlaybackTime(0)).toBe('00:00');
    expect(formatPlaybackTime(65)).toBe('01:05');
    expect(formatPlaybackTime(-10)).toBe('00:00');
  });
});
