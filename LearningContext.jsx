import { createContext, useContext, useMemo, useCallback } from 'react';
import coursesData from '../data/courses.json';
import quizzesData from '../data/quizzes.json';
import mockActivity from '../data/mockActivity.json';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import {
  computeOverallStats,
  getCourseProgress,
  evaluateQuizAttempt,
  getBestQuizAttempt,
  evaluateCertificateEligibility,
} from '../utils/progress';
import { generateCertificateId } from '../utils/certificate';

const LearningContext = createContext(null);

const nowIso = () => new Date().toISOString();
const hoursAgoIso = (hours) => new Date(Date.now() - hours * 3600 * 1000).toISOString();

const createInitialDemoState = () => ({
  enrolled: [
    {
      courseId: 'react-architecture-mastery',
      enrolledAt: hoursAgoIso(24 * 12),
      lastAccessedAt: hoursAgoIso(2),
    },
    {
      courseId: 'ui-ux-design-systems',
      enrolledAt: hoursAgoIso(24 * 18),
      lastAccessedAt: hoursAgoIso(26),
    },
    {
      courseId: 'data-structures-algorithms-js',
      enrolledAt: hoursAgoIso(24 * 9),
      lastAccessedAt: hoursAgoIso(5),
    },
    {
      courseId: 'python-data-analytics',
      enrolledAt: hoursAgoIso(24 * 3),
      lastAccessedAt: hoursAgoIso(48),
    },
  ],
  wishlist: ['typescript-for-react', 'applied-ai-product-builders'],
  progress: {
    'react-architecture-mastery': ['r-1', 'r-2', 'r-3', 'r-4'],
    'ui-ux-design-systems': ['u-1', 'u-2', 'u-3', 'u-4', 'u-5', 'u-6', 'u-7', 'u-8'],
    'data-structures-algorithms-js': ['d-1', 'd-2', 'd-3'],
    'python-data-analytics': [],
  },
  playbackPositions: {
    'react-architecture-mastery': { 'r-4': 18, 'r-5': 12 },
    'data-structures-algorithms-js': { 'd-4': 8 },
  },
  lastAccessedLessons: {
    'react-architecture-mastery': 'r-4',
    'ui-ux-design-systems': 'u-8',
    'data-structures-algorithms-js': 'd-3',
  },
  quizAttempts: {
    'ui-ux-design-systems': [
      {
        id: 'qa-demo-1',
        courseId: 'ui-ux-design-systems',
        score: 4,
        total: 5,
        percentage: 80,
        passed: true,
        passThreshold: 70,
        timeTakenSec: 112,
        completedAt: hoursAgoIso(28),
        answers: { 'uq-1': 1, 'uq-2': 2, 'uq-3': 1, 'uq-4': 1, 'uq-5': 0 },
      },
    ],
    'data-structures-algorithms-js': [
      {
        id: 'qa-demo-2',
        courseId: 'data-structures-algorithms-js',
        score: 2,
        total: 5,
        percentage: 40,
        passed: false,
        passThreshold: 70,
        timeTakenSec: 145,
        completedAt: hoursAgoIso(18),
        answers: { 'dq-1': 3, 'dq-2': 0, 'dq-3': 1, 'dq-4': 2, 'dq-5': 2 },
      },
    ],
  },
  certificates: {
    'ui-ux-design-systems': {
      certificateId: 'LS-2026-UI84-K7P2',
      courseId: 'ui-ux-design-systems',
      courseTitle: 'UI/UX Design Systems with Tailwind & Figma',
      studentName: 'Aarav Sharma',
      instructorName: 'Daniel Brooks',
      issuedAt: hoursAgoIso(26),
      quizScore: 80,
      durationHours: 11.0,
    },
  },
  goals: mockActivity.defaultGoals,
  activityLog: [
    {
      id: 'act-1',
      courseId: 'react-architecture-mastery',
      lessonTitle: 'Scalable State with Context API & useReducer',
      durationMin: 75,
      timestamp: hoursAgoIso(2),
      day: new Date().toLocaleDateString('en-US', { weekday: 'short' }),
    },
    {
      id: 'act-2',
      courseId: 'data-structures-algorithms-js',
      lessonTitle: 'Hash Maps, Sets & Frequency Counters',
      durationMin: 60,
      timestamp: hoursAgoIso(5),
      day: new Date().toLocaleDateString('en-US', { weekday: 'short' }),
    },
  ],
  weeklyActivity: mockActivity.baseWeeklyHours,
  notifications: mockActivity.notifications,
});

const createFreshUserState = () => ({
  enrolled: [],
  wishlist: [],
  progress: {},
  playbackPositions: {},
  lastAccessedLessons: {},
  quizAttempts: {},
  certificates: {},
  goals: [
    {
      id: `goal-welcome-${Date.now()}`,
      title: 'Enroll in your first course',
      target: 1,
      current: 0,
      unit: 'course',
      dueLabel: 'Getting started',
      completed: false,
    },
  ],
  activityLog: [],
  weeklyActivity: mockActivity.baseWeeklyHours.map((d) => ({ ...d, hours: 0, lessons: 0 })),
  notifications: [
    {
      id: 'n-welcome',
      title: 'Welcome to LearnSphere!',
      message: 'Explore our catalog and enroll in your first course to start tracking progress.',
      time: 'Just now',
      unread: true,
    },
  ],
});

/**
 * Ensures older localStorage entries from the 60% milestone seamlessly gain
 * the new 80% milestone fields without losing any user progress.
 */
function normalizeUserState(raw) {
  if (!raw) return createFreshUserState();
  return {
    ...createFreshUserState(),
    ...raw,
    playbackPositions: raw.playbackPositions || {},
    lastAccessedLessons: raw.lastAccessedLessons || {},
    quizAttempts: raw.quizAttempts || {},
    certificates: raw.certificates || {},
    goals: Array.isArray(raw.goals) ? raw.goals : [],
    activityLog: Array.isArray(raw.activityLog) ? raw.activityLog : [],
    notifications: Array.isArray(raw.notifications) ? raw.notifications : [],
  };
}

export function LearningProvider({ children }) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [storeByUser, setStoreByUser] = useLocalStorage('learnsphere_learning_store', {
    'demo-student': createInitialDemoState(),
  });

  const userKey = user?.id || 'guest';

  const currentData = useMemo(() => {
    if (userKey === 'guest') {
      return createFreshUserState();
    }
    if (storeByUser[userKey]) {
      return normalizeUserState(storeByUser[userKey]);
    }
    return userKey === 'demo-student' ? createInitialDemoState() : createFreshUserState();
  }, [storeByUser, userKey]);

  const updateCurrentUserData = useCallback(
    (updater) => {
      if (userKey === 'guest') return;
      setStoreByUser((prev) => {
        const base = normalizeUserState(
          prev[userKey] ||
            (userKey === 'demo-student' ? createInitialDemoState() : createFreshUserState())
        );
        return {
          ...prev,
          [userKey]: updater(base),
        };
      });
    },
    [userKey, setStoreByUser]
  );

  const courses = coursesData;
  const quizzes = quizzesData;

  const categories = useMemo(() => {
    return ['All', ...new Set(courses.map((c) => c.category))];
  }, [courses]);

  const getCourseById = useCallback(
    (courseId) => courses.find((c) => c.id === courseId) || null,
    [courses]
  );

  const getQuizByCourseId = useCallback(
    (courseId) => quizzes.find((q) => q.courseId === courseId) || null,
    [quizzes]
  );

  const isEnrolled = useCallback(
    (courseId) => currentData.enrolled.some((e) => e.courseId === courseId),
    [currentData.enrolled]
  );

  const isWishlisted = useCallback(
    (courseId) => currentData.wishlist.includes(courseId),
    [currentData.wishlist]
  );

  const getBestQuizAttemptForCourse = useCallback(
    (courseId) => getBestQuizAttempt(currentData.quizAttempts[courseId] || []),
    [currentData.quizAttempts]
  );

  const getCertificateEligibility = useCallback(
    (courseId) => {
      const course = getCourseById(courseId);
      if (!course) {
        return {
          lessonsCompleted: false,
          quizPassed: false,
          isEligible: false,
          bestScore: null,
          attemptsCount: 0,
          completedCount: 0,
          totalCount: 0,
          pendingCount: 0,
          certificate: null,
        };
      }
      return evaluateCertificateEligibility(
        course,
        currentData.progress[courseId] || [],
        currentData.quizAttempts[courseId] || [],
        currentData.certificates[courseId] || null
      );
    },
    [getCourseById, currentData.progress, currentData.quizAttempts, currentData.certificates]
  );

  const enrolledCourses = useMemo(() => {
    return currentData.enrolled
      .map((entry) => {
        const course = courses.find((c) => c.id === entry.courseId);
        if (!course) return null;
        const completedLessonIds = currentData.progress[course.id] || [];
        const progressStats = getCourseProgress(course, completedLessonIds);
        const attempts = currentData.quizAttempts[course.id] || [];
        const bestQuizAttempt = getBestQuizAttempt(attempts);
        const lastLessonId = currentData.lastAccessedLessons[course.id] || null;
        const certificate = currentData.certificates[course.id] || null;
        const eligibility = evaluateCertificateEligibility(
          course,
          completedLessonIds,
          attempts,
          certificate
        );
        return {
          ...course,
          enrolledAt: entry.enrolledAt,
          lastAccessedAt: entry.lastAccessedAt,
          lastLessonId,
          completedLessonIds,
          progressStats,
          bestQuizAttempt,
          quizAttemptsCount: attempts.length,
          certificate,
          certificateEligibility: eligibility,
        };
      })
      .filter(Boolean)
      .sort((a, b) => new Date(b.lastAccessedAt) - new Date(a.lastAccessedAt));
  }, [
    currentData.enrolled,
    currentData.progress,
    currentData.quizAttempts,
    currentData.lastAccessedLessons,
    currentData.certificates,
    courses,
  ]);

  const wishlistedCourses = useMemo(() => {
    return currentData.wishlist
      .map((id) => courses.find((c) => c.id === id))
      .filter(Boolean);
  }, [currentData.wishlist, courses]);

  const issuedCertificates = useMemo(() => {
    return Object.values(currentData.certificates || {}).sort(
      (a, b) => new Date(b.issuedAt) - new Date(a.issuedAt)
    );
  }, [currentData.certificates]);

  const stats = useMemo(() => {
    return computeOverallStats(
      enrolledCourses,
      currentData.progress,
      currentData.quizAttempts,
      currentData.certificates
    );
  }, [enrolledCourses, currentData.progress, currentData.quizAttempts, currentData.certificates]);

  const enrollCourse = useCallback(
    (courseId) => {
      if (!user) {
        addToast('Please sign in to enroll in courses.', 'warning');
        return false;
      }
      const course = getCourseById(courseId);
      if (!course) return false;

      if (currentData.enrolled.some((e) => e.courseId === courseId)) {
        addToast('You are already enrolled in this course.', 'info');
        return true;
      }

      const timestamp = nowIso();
      updateCurrentUserData((prev) => ({
        ...prev,
        enrolled: [{ courseId, enrolledAt: timestamp, lastAccessedAt: timestamp }, ...prev.enrolled],
        wishlist: prev.wishlist.filter((id) => id !== courseId),
        progress: {
          ...prev.progress,
          [courseId]: prev.progress[courseId] || [],
        },
        goals: prev.goals.map((g) => {
          if (g.unit === 'course' && !g.completed) {
            const nextVal = Math.min(g.target, g.current + 1);
            return {
              ...g,
              current: nextVal,
              completed: nextVal >= g.target,
              dueLabel: nextVal >= g.target ? 'Completed' : g.dueLabel,
            };
          }
          return g;
        }),
        notifications: [
          {
            id: `n-${Date.now()}`,
            title: 'Enrollment confirmed',
            message: `You enrolled in "${course.title}". Start learning in the video studio today.`,
            time: 'Just now',
            unread: true,
          },
          ...prev.notifications.slice(0, 9),
        ],
      }));

      addToast(`Enrolled in "${course.title}"`, 'success');
      return true;
    },
    [user, currentData.enrolled, getCourseById, updateCurrentUserData, addToast]
  );

  const unenrollCourse = useCallback(
    (courseId) => {
      const course = getCourseById(courseId);
      updateCurrentUserData((prev) => {
        const nextProgress = { ...prev.progress };
        const nextPlayback = { ...prev.playbackPositions };
        const nextLastLesson = { ...prev.lastAccessedLessons };
        delete nextProgress[courseId];
        delete nextPlayback[courseId];
        delete nextLastLesson[courseId];
        return {
          ...prev,
          enrolled: prev.enrolled.filter((e) => e.courseId !== courseId),
          progress: nextProgress,
          playbackPositions: nextPlayback,
          lastAccessedLessons: nextLastLesson,
        };
      });
      if (course) {
        addToast(`Removed "${course.title}" from My Learning.`, 'info');
      }
    },
    [getCourseById, updateCurrentUserData, addToast]
  );

  const toggleWishlist = useCallback(
    (courseId) => {
      if (!user) {
        addToast('Sign in to save courses to your wishlist.', 'warning');
        return false;
      }
      const course = getCourseById(courseId);
      const exists = currentData.wishlist.includes(courseId);
      updateCurrentUserData((prev) => ({
        ...prev,
        wishlist: exists
          ? prev.wishlist.filter((id) => id !== courseId)
          : [courseId, ...prev.wishlist],
      }));
      if (course) {
        addToast(
          exists
            ? `Removed "${course.title}" from wishlist.`
            : `Saved "${course.title}" to wishlist.`,
          exists ? 'info' : 'success'
        );
      }
      return true;
    },
    [user, currentData.wishlist, getCourseById, updateCurrentUserData, addToast]
  );

  const touchCourseAccess = useCallback(
    (courseId) => {
      if (!user || !currentData.enrolled.some((e) => e.courseId === courseId)) return;
      updateCurrentUserData((prev) => ({
        ...prev,
        enrolled: prev.enrolled.map((e) =>
          e.courseId === courseId ? { ...e, lastAccessedAt: nowIso() } : e
        ),
      }));
    },
    [user, currentData.enrolled, updateCurrentUserData]
  );

  const setLastAccessedLesson = useCallback(
    (courseId, lessonId) => {
      if (!user || !courseId || !lessonId) return;
      updateCurrentUserData((prev) => {
        if (prev.lastAccessedLessons[courseId] === lessonId) return prev;
        return {
          ...prev,
          lastAccessedLessons: {
            ...prev.lastAccessedLessons,
            [courseId]: lessonId,
          },
          enrolled: prev.enrolled.map((e) =>
            e.courseId === courseId ? { ...e, lastAccessedAt: nowIso() } : e
          ),
        };
      });
    },
    [user, updateCurrentUserData]
  );

  const getLastAccessedLesson = useCallback(
    (courseId) => currentData.lastAccessedLessons[courseId] || null,
    [currentData.lastAccessedLessons]
  );

  const savePlaybackPosition = useCallback(
    (courseId, lessonId, seconds) => {
      if (!user || !courseId || !lessonId) return;
      const rounded = Math.max(0, Math.floor(Number(seconds) || 0));
      updateCurrentUserData((prev) => ({
        ...prev,
        playbackPositions: {
          ...prev.playbackPositions,
          [courseId]: {
            ...(prev.playbackPositions[courseId] || {}),
            [lessonId]: rounded,
          },
        },
      }));
    },
    [user, updateCurrentUserData]
  );

  const getPlaybackPosition = useCallback(
    (courseId, lessonId) => currentData.playbackPositions?.[courseId]?.[lessonId] || 0,
    [currentData.playbackPositions]
  );

  const toggleLessonComplete = useCallback(
    (courseId, lessonId, forceValue = null) => {
      const course = getCourseById(courseId);
      const lesson = course?.lessons?.find((l) => l.id === lessonId);
      if (!course || !lesson) return;

      const todayLabel = new Date().toLocaleDateString('en-US', { weekday: 'short' });
      const durationHours = Number(((lesson.durationMin || 45) / 60).toFixed(2));
      const currentlyComplete = (currentData.progress[courseId] || []).includes(lessonId);
      const willBeComplete = forceValue !== null ? Boolean(forceValue) : !currentlyComplete;
      if (forceValue !== null && willBeComplete === currentlyComplete) return;

      updateCurrentUserData((prev) => {
        const currentIds = prev.progress[courseId] || [];
        const hasId = currentIds.includes(lessonId);
        const isNowComplete = forceValue !== null ? Boolean(forceValue) : !hasId;
        if (forceValue !== null && isNowComplete === hasId) return prev;

        const updatedIds = isNowComplete
          ? [...new Set([...currentIds, lessonId])]
          : currentIds.filter((id) => id !== lessonId);

        const nextWeekly = prev.weeklyActivity.map((item) => {
          if (item.day !== todayLabel) return item;
          const nextHours = Math.max(
            0,
            Number((item.hours + (isNowComplete ? durationHours : -durationHours)).toFixed(1))
          );
          const nextLessons = Math.max(0, item.lessons + (isNowComplete ? 1 : -1));
          return { ...item, hours: nextHours, lessons: nextLessons };
        });

        const nextActivity = isNowComplete
          ? [
              {
                id: `act-${Date.now()}`,
                courseId,
                lessonTitle: lesson.title,
                durationMin: lesson.durationMin || 45,
                timestamp: nowIso(),
                day: todayLabel,
              },
              ...prev.activityLog.slice(0, 19),
            ]
          : prev.activityLog;

        const nextEnrolled = prev.enrolled.map((e) =>
          e.courseId === courseId ? { ...e, lastAccessedAt: nowIso() } : e
        );

        const allDone = updatedIds.length === course.lessons.length;
        const nextNotifications =
          allDone && isNowComplete
            ? [
                {
                  id: `n-done-${Date.now()}`,
                  title: 'All lessons completed!',
                  message: `You finished all ${course.lessons.length} lessons in "${course.title}". Take the assessment quiz to unlock your certificate!`,
                  time: 'Just now',
                  unread: true,
                },
                ...prev.notifications.slice(0, 9),
              ]
            : prev.notifications;

        return {
          ...prev,
          enrolled: nextEnrolled,
          lastAccessedLessons: {
            ...prev.lastAccessedLessons,
            [courseId]: lessonId,
          },
          progress: {
            ...prev.progress,
            [courseId]: updatedIds,
          },
          weeklyActivity: nextWeekly,
          activityLog: nextActivity,
          notifications: nextNotifications,
        };
      });

      if (willBeComplete) {
        addToast(`Completed "${lesson.title}"`, 'success');
      }
    },
    [currentData.progress, getCourseById, updateCurrentUserData, addToast]
  );

  const markNextLessonComplete = useCallback(
    (courseId) => {
      const course = getCourseById(courseId);
      if (!course) return;
      const completed = currentData.progress[courseId] || [];
      const nextLesson = course.lessons.find((l) => !completed.includes(l.id));
      if (nextLesson) {
        toggleLessonComplete(courseId, nextLesson.id, true);
      }
    },
    [currentData.progress, getCourseById, toggleLessonComplete]
  );

  const submitQuizAttempt = useCallback(
    (courseId, { answers, timeTakenSec = 0 }) => {
      const course = getCourseById(courseId);
      const quiz = getQuizByCourseId(courseId);
      if (!course || !quiz) return null;

      const evaluated = evaluateQuizAttempt(quiz, answers);
      const attempt = {
        id: `qa-${Date.now()}`,
        courseId,
        score: evaluated.score,
        total: evaluated.total,
        percentage: evaluated.percentage,
        passed: evaluated.passed,
        passThreshold: evaluated.passThreshold,
        timeTakenSec,
        completedAt: nowIso(),
        answers: { ...answers },
      };

      const todayLabel = new Date().toLocaleDateString('en-US', { weekday: 'short' });

      updateCurrentUserData((prev) => {
        const existingAttempts = prev.quizAttempts[courseId] || [];
        const completedLessonIds = prev.progress[courseId] || [];
        const allLessonsDone = completedLessonIds.length === course.lessons.length;

        const nextNotifs = [
          {
            id: `n-quiz-${Date.now()}`,
            title: evaluated.passed ? 'Assessment passed!' : 'Quiz attempt recorded',
            message: evaluated.passed
              ? `You scored ${evaluated.percentage}% (${evaluated.score}/${evaluated.total}) on "${course.title}".${
                  allLessonsDone ? ' Your certificate is now ready to generate!' : ''
                }`
              : `You scored ${evaluated.percentage}% on "${course.title}". Review answers and retake anytime.`,
            time: 'Just now',
            unread: true,
          },
          ...prev.notifications.slice(0, 9),
        ];

        const nextActivity = [
          {
            id: `act-quiz-${Date.now()}`,
            courseId,
            lessonTitle: `Quiz: ${quiz.title} (${evaluated.percentage}%)`,
            durationMin: Math.max(1, Math.round(timeTakenSec / 60)),
            timestamp: nowIso(),
            day: todayLabel,
          },
          ...prev.activityLog.slice(0, 19),
        ];

        return {
          ...prev,
          quizAttempts: {
            ...prev.quizAttempts,
            [courseId]: [attempt, ...existingAttempts],
          },
          activityLog: nextActivity,
          notifications: nextNotifs,
        };
      });

      addToast(
        evaluated.passed
          ? `Quiz passed with ${evaluated.percentage}%!`
          : `Quiz submitted: ${evaluated.percentage}%. Pass mark is ${evaluated.passThreshold}%.`,
        evaluated.passed ? 'success' : 'warning'
      );

      return { attempt, evaluated };
    },
    [getCourseById, getQuizByCourseId, updateCurrentUserData, addToast]
  );

  const issueCertificate = useCallback(
    (courseId) => {
      if (!user) {
        addToast('Sign in to generate certificates.', 'warning');
        return null;
      }
      const course = getCourseById(courseId);
      if (!course) return null;

      const existing = currentData.certificates[courseId];
      if (existing) {
        return existing;
      }

      const eligibility = getCertificateEligibility(courseId);
      if (!eligibility.isEligible) {
        addToast(
          'Complete all lessons and pass the assessment quiz to unlock this certificate.',
          'warning'
        );
        return null;
      }

      const certificate = {
        certificateId: generateCertificateId(courseId),
        courseId: course.id,
        courseTitle: course.title,
        studentName: user.name,
        instructorName: course.instructor.name,
        issuedAt: nowIso(),
        quizScore: eligibility.bestScore,
        durationHours: course.durationHours,
      };

      let issuedRecord = certificate;
      let wasCreated = false;

      updateCurrentUserData((prev) => {
        if (prev.certificates?.[courseId]) {
          issuedRecord = prev.certificates[courseId];
          return prev;
        }
        const prevEligibility = evaluateCertificateEligibility(
          course,
          prev.progress[courseId] || [],
          prev.quizAttempts[courseId] || [],
          null
        );
        if (!prevEligibility.isEligible) {
          return prev;
        }
        wasCreated = true;
        return {
          ...prev,
          certificates: {
            ...prev.certificates,
            [courseId]: certificate,
          },
          notifications: [
            {
              id: `n-cert-${Date.now()}`,
              title: 'Certificate earned!',
              message: `Your verified certificate for "${course.title}" (${certificate.certificateId}) is ready to download.`,
              time: 'Just now',
              unread: true,
            },
            ...prev.notifications.slice(0, 9),
          ],
        };
      });

      if (wasCreated) {
        addToast(`Certificate generated for "${course.title}"!`, 'success');
      }
      return issuedRecord;
    },
    [user, getCourseById, currentData.certificates, getCertificateEligibility, updateCurrentUserData, addToast]
  );

  const addGoal = useCallback(
    ({ title, target = 3, unit = 'lessons', dueLabel = 'This week' }) => {
      const newGoal = {
        id: `goal-${Date.now()}`,
        title: title.trim(),
        target: Math.max(1, Number(target) || 1),
        current: 0,
        unit,
        dueLabel,
        completed: false,
      };
      updateCurrentUserData((prev) => ({
        ...prev,
        goals: [newGoal, ...prev.goals],
      }));
      addToast('Learning goal added.', 'success');
    },
    [updateCurrentUserData, addToast]
  );

  const toggleGoalComplete = useCallback(
    (goalId) => {
      updateCurrentUserData((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => {
          if (g.id !== goalId) return g;
          const nextDone = !g.completed;
          return {
            ...g,
            completed: nextDone,
            current: nextDone ? g.target : Math.min(g.current, Math.max(0, g.target - 1)),
            dueLabel: nextDone ? 'Completed' : 'In progress',
          };
        }),
      }));
    },
    [updateCurrentUserData]
  );

  const deleteGoal = useCallback(
    (goalId) => {
      updateCurrentUserData((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.id !== goalId),
      }));
      addToast('Goal removed.', 'info');
    },
    [updateCurrentUserData, addToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    updateCurrentUserData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
    }));
  }, [updateCurrentUserData]);

  const resetDemoData = useCallback(() => {
    if (!user) return;
    setStoreByUser((prev) => ({
      ...prev,
      [user.id]: user.id === 'demo-student' ? createInitialDemoState() : createFreshUserState(),
    }));
    addToast('Learning data reset to defaults.', 'info');
  }, [user, setStoreByUser, addToast]);

  const value = {
    courses,
    categories,
    enrolledCourses,
    wishlistedCourses,
    wishlistIds: currentData.wishlist,
    progressMap: currentData.progress,
    playbackPositions: currentData.playbackPositions,
    lastAccessedLessons: currentData.lastAccessedLessons,
    quizAttemptsMap: currentData.quizAttempts,
    certificatesMap: currentData.certificates,
    issuedCertificates,
    goals: currentData.goals,
    activityLog: currentData.activityLog,
    weeklyActivity: currentData.weeklyActivity,
    upcomingActivities: mockActivity.upcomingActivities,
    notifications: currentData.notifications,
    unreadCount: currentData.notifications.filter((n) => n.unread).length,
    stats,
    getCourseById,
    getQuizByCourseId,
    getBestQuizAttemptForCourse,
    getCertificateEligibility,
    isEnrolled,
    isWishlisted,
    enrollCourse,
    unenrollCourse,
    toggleWishlist,
    touchCourseAccess,
    setLastAccessedLesson,
    getLastAccessedLesson,
    savePlaybackPosition,
    getPlaybackPosition,
    toggleLessonComplete,
    markNextLessonComplete,
    submitQuizAttempt,
    issueCertificate,
    addGoal,
    toggleGoalComplete,
    deleteGoal,
    markAllNotificationsRead,
    resetDemoData,
  };

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
}

export function useLearning() {
  const context = useContext(LearningContext);
  if (!context) {
    throw new Error('useLearning must be used within a LearningProvider');
  }
  return context;
}
