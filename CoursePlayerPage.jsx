import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  RotateCcw,
  RotateCw,
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  ClipboardCheck,
  Award,
  Clock,
  ListVideo,
  X,
  FileText,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { ProgressBar } from '../components/common/ProgressBar';
import { EmptyState } from '../components/common/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatMinutes, groupLessonsByModule } from '../utils/formatters';
import { getCourseProgress, formatPlaybackTime } from '../utils/progress';

const PLAYBACK_SPEEDS = [0.75, 1, 1.25, 1.5, 2];

export function CoursePlayerPage() {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const {
    getCourseById,
    isEnrolled,
    enrollCourse,
    progressMap,
    toggleLessonComplete,
    getLastAccessedLesson,
    setLastAccessedLesson,
    getPlaybackPosition,
    savePlaybackPosition,
    getQuizByCourseId,
    getCertificateEligibility,
  } = useLearning();

  const videoRef = useRef(null);
  const playerContainerRef = useRef(null);
  const lastSavedRef = useRef(0);
  const restoredForLessonRef = useRef(null);

  const course = getCourseById(courseId);
  const enrolled = course ? isEnrolled(course.id) : false;
  const quiz = course ? getQuizByCourseId(course.id) : null;
  const eligibility = course ? getCertificateEligibility(course.id) : null;

  const activeLesson = useMemo(() => {
    if (!course?.lessons?.length) return null;
    if (lessonId) {
      return course.lessons.find((l) => l.id === lessonId) || course.lessons[0];
    }
    const remembered = getLastAccessedLesson(course.id);
    if (remembered) {
      const found = course.lessons.find((l) => l.id === remembered);
      if (found) return found;
    }
    const completed = progressMap[course.id] || [];
    return course.lessons.find((l) => !completed.includes(l.id)) || course.lessons[0];
  }, [course, lessonId, getLastAccessedLesson, progressMap]);

  useDocumentTitle(activeLesson ? `${activeLesson.title} · Player` : 'Course Player');

  const completedIds = course ? progressMap[course.id] || [] : [];
  const progressStats = getCourseProgress(course, completedIds);
  const modules = course ? groupLessonsByModule(course.lessons) : {};

  const currentLessonIndex =
    course?.lessons?.findIndex((l) => l.id === activeLesson?.id) ?? -1;
  const prevLesson = currentLessonIndex > 0 ? course.lessons[currentLessonIndex - 1] : null;
  const nextLesson =
    currentLessonIndex >= 0 && currentLessonIndex < (course?.lessons?.length || 0) - 1
      ? course.lessons[currentLessonIndex + 1]
      : null;

  const isLessonComplete = activeLesson ? completedIds.includes(activeLesson.id) : false;
  const lastAccessedLessonId = course ? getLastAccessedLesson(course.id) : null;

  // Player UI state
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.9);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [videoSrc, setVideoSrc] = useState('');
  const [usedFallback, setUsedFallback] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [resumeBanner, setResumeBanner] = useState(null);

  // Sync URL cleanly when lesson changes & track last accessed
  useEffect(() => {
    if (!course || !activeLesson) return;
    if (enrolled) {
      setLastAccessedLesson(course.id, activeLesson.id);
    }
    setVideoSrc(activeLesson.videoUrl || '');
    setUsedFallback(false);
    setVideoError(false);
    setIsPlaying(false);
    restoredForLessonRef.current = null;
    lastSavedRef.current = 0;

    const savedSec = getPlaybackPosition(course.id, activeLesson.id);
    setCurrentTime(savedSec);
    setResumeBanner(savedSec >= 3 ? savedSec : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course?.id, activeLesson?.id]);

  // Save current position on unmount
  useEffect(() => {
    const courseIdCopy = course?.id;
    const lessonIdCopy = activeLesson?.id;
    return () => {
      if (videoRef.current && enrolled && courseIdCopy && lessonIdCopy) {
        const pos = videoRef.current.currentTime;
        if (pos > 0) {
          savePlaybackPosition(courseIdCopy, lessonIdCopy, pos);
        }
      }
    };
  }, [course?.id, activeLesson?.id, enrolled, savePlaybackPosition]);

  // Sync playback rate & volume to DOM element
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
      videoRef.current.volume = isMuted ? 0 : volume;
      videoRef.current.muted = isMuted;
    }
  }, [playbackRate, volume, isMuted]);

  // Keyboard shortcuts for accessible player control
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) {
        return;
      }
      if (e.key === 'Escape' && mobileDrawerOpen) {
        setMobileDrawerOpen(false);
        return;
      }
      const video = videoRef.current;
      if (!video || videoError) return;

      switch (e.key.toLowerCase()) {
        case ' ':
          e.preventDefault();
          if (video.paused) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
          break;
        case 'arrowleft':
          e.preventDefault();
          video.currentTime = Math.max(0, video.currentTime - 10);
          break;
        case 'arrowright':
          e.preventDefault();
          video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
          break;
        case 'm':
          setIsMuted((prev) => !prev);
          break;
        case 'f':
          if (document.fullscreenElement) {
            document.exitFullscreen?.();
          } else {
            playerContainerRef.current?.requestFullscreen?.();
          }
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileDrawerOpen, videoError]);

  if (!course || !activeLesson) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={BookOpen}
          title="Lesson not found"
          description="We could not locate this course or lesson. Return to your library to continue learning."
          action={
            <Link to="/my-learning">
              <Button variant="primary">Go to My Learning</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    setDuration(video.duration || 0);

    if (restoredForLessonRef.current !== activeLesson.id) {
      restoredForLessonRef.current = activeLesson.id;
      const savedSec = getPlaybackPosition(course.id, activeLesson.id);
      if (savedSec > 2 && savedSec < (video.duration || 0) - 2) {
        video.currentTime = savedSec;
        setCurrentTime(savedSec);
      }
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    const sec = video.currentTime;
    setCurrentTime(sec);

    if (enrolled && Math.abs(sec - lastSavedRef.current) >= 3) {
      lastSavedRef.current = sec;
      savePlaybackPosition(course.id, activeLesson.id, sec);
    }
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
    if (enrolled) {
      savePlaybackPosition(course.id, activeLesson.id, 0);
      if (!isLessonComplete) {
        toggleLessonComplete(course.id, activeLesson.id, true);
      }
    }
  };

  const handleVideoError = () => {
    if (!usedFallback && activeLesson.fallbackVideoUrl) {
      setUsedFallback(true);
      setVideoSrc(activeLesson.fallbackVideoUrl);
    } else {
      setVideoError(true);
      setIsPlaying(false);
    }
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video || videoError) return;
    if (video.paused) {
      video.play().catch(() => {
        addToast('Playback was blocked by the browser. Click play again.', 'warning');
      });
    } else {
      video.pause();
      if (enrolled) savePlaybackPosition(course.id, activeLesson.id, video.currentTime);
    }
  };

  const handleSeek = (e) => {
    const val = Number(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = val;
      setCurrentTime(val);
      if (enrolled) savePlaybackPosition(course.id, activeLesson.id, val);
    }
  };

  const handleSkip = (delta) => {
    const video = videoRef.current;
    if (!video) return;
    const target = Math.max(0, Math.min(duration || 0, video.currentTime + delta));
    video.currentTime = target;
    setCurrentTime(target);
    if (enrolled) savePlaybackPosition(course.id, activeLesson.id, target);
  };

  const handleFullscreen = () => {
    const el = playerContainerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      el.requestFullscreen?.();
    }
  };

  const goToLesson = (lesson) => {
    if (videoRef.current && enrolled) {
      savePlaybackPosition(course.id, activeLesson.id, videoRef.current.currentTime);
    }
    setMobileDrawerOpen(false);
    navigate(`/learn/${course.id}/${lesson.id}`);
  };

  const curriculumContent = (
    <div className="flex h-full flex-col">
      <div className="border-b border-slate-200 p-4 dark:border-navy-800">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-navy-900 dark:text-white">Course Curriculum</h2>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden dark:hover:bg-navy-800"
            aria-label="Close curriculum"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            {progressStats.completedCount}/{progressStats.totalCount} completed
          </span>
          <span className="font-bold text-accent-600 dark:text-accent-400 tabular-nums">
            {progressStats.percentage}%
          </span>
        </div>
        <ProgressBar value={progressStats.percentage} size="sm" className="mt-2" />
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-navy-800">
        {Object.entries(modules).map(([moduleName, moduleLessons]) => {
          const doneCount = moduleLessons.filter((l) => completedIds.includes(l.id)).length;
          return (
            <div key={moduleName} className="p-2">
              <div className="flex items-center justify-between px-2.5 py-2">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {moduleName}
                </p>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {doneCount}/{moduleLessons.length}
                </span>
              </div>

              <div className="space-y-1">
                {moduleLessons.map((lesson) => {
                  const isActive = lesson.id === activeLesson.id;
                  const done = completedIds.includes(lesson.id);
                  const savedSec = getPlaybackPosition(course.id, lesson.id);
                  const isRecent = lesson.id === lastAccessedLessonId && !isActive;

                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => goToLesson(lesson)}
                      className={`flex w-full items-start gap-2.5 rounded-[10px] border px-2.5 py-2.5 text-left transition-all duration-150 ${
                        isActive
                          ? 'border-brand-200 bg-brand-50 text-brand-900 shadow-sm dark:border-brand-500/35 dark:bg-brand-500/15 dark:text-white'
                          : 'border-transparent hover:bg-[#F4F6FB] text-[#172033] dark:text-slate-300 dark:hover:bg-navy-800/60'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-600 dark:text-accent-400" />
                      ) : isActive ? (
                        <Play className="mt-0.5 h-4 w-4 shrink-0 fill-brand-600 text-brand-600 dark:fill-brand-400 dark:text-brand-400" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 dark:text-navy-600" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-xs font-semibold leading-snug ${
                            isActive ? 'text-brand-700 dark:text-brand-300' : ''
                          }`}
                        >
                          {lesson.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {formatMinutes(lesson.durationMin)}
                          </span>
                          {savedSec >= 3 && !done && (
                            <span className="font-medium text-brand-600 dark:text-brand-400">
                              Resume {formatPlaybackTime(savedSec)}
                            </span>
                          )}
                          {isRecent && (
                            <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-navy-700 dark:text-slate-300">
                              Recent
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Assessment & Certificate Footer Links */}
      <div className="border-t border-slate-200 bg-slate-50/70 p-3 space-y-2 dark:border-navy-800 dark:bg-navy-900">
        {quiz && (
          <Link
            to={`/courses/${course.id}/quiz`}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-navy-900 transition-colors hover:border-brand-300 hover:bg-brand-50/40 dark:border-navy-700 dark:bg-navy-800 dark:text-white"
          >
            <span className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              Course Assessment Quiz
            </span>
            {eligibility?.quizPassed ? (
              <Badge tone="teal">Passed</Badge>
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            )}
          </Link>
        )}
        <Link
          to="/certificates"
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-navy-900 transition-colors hover:border-accent-300 hover:bg-accent-50/40 dark:border-navy-700 dark:bg-navy-800 dark:text-white"
        >
          <span className="flex items-center gap-2">
            <Award className="h-4 w-4 text-accent-600 dark:text-accent-400" />
            Certificate Status
          </span>
          <Badge tone={eligibility?.certificate || eligibility?.isEligible ? 'teal' : 'slate'}>
            {eligibility?.certificate
              ? 'Earned'
              : eligibility?.isEligible
              ? 'Ready'
              : 'Locked'}
          </Badge>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-canvas dark:bg-navy-950">
      {/* Immersive Studio Top Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-white/10 bg-[#0A0F1D] px-4 text-white">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to={`/courses/${course.id}`}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-slate-200 hover:bg-white/20"
            title="Back to Course Overview"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold sm:text-sm">{course.title}</p>
            <p className="hidden truncate text-[11px] text-slate-400 sm:block">
              Lesson {currentLessonIndex + 1} of {course.lessons.length} · {activeLesson.title}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden md:flex items-center gap-2.5 rounded-full bg-navy-800 px-3 py-1 text-xs">
            <span className="text-slate-300 tabular-nums">{progressStats.percentage}% complete</span>
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-navy-950">
              <div
                className="h-full rounded-full bg-accent-400 transition-all duration-300"
                style={{ width: `${progressStats.percentage}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="hidden lg:inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            <ListVideo className="h-3.5 w-3.5" />
            {sidebarOpen ? 'Hide Syllabus' : 'Show Syllabus'}
          </button>

          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="inline-flex lg:hidden items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            <ListVideo className="h-3.5 w-3.5" />
            Syllabus
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex flex-1 min-h-0">
        {/* Video & Lesson Content Area */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Video Stage */}
          <div
            ref={playerContainerRef}
            className="relative bg-black w-full aspect-video max-h-[68vh] flex items-center justify-center group"
          >
            {videoError ? (
              <div className="flex flex-col items-center justify-center px-6 text-center text-white">
                <AlertCircle className="h-10 w-10 text-amber-400" />
                <p className="mt-3 text-sm font-semibold">Video stream could not be loaded</p>
                <p className="mt-1 max-w-sm text-xs text-slate-400">
                  Check your internet connection or try reloading. You can still review lesson notes
                  and mark this lesson complete.
                </p>
                <Button
                  size="sm"
                  variant="accent"
                  className="mt-4"
                  onClick={() => {
                    setVideoError(false);
                    setVideoSrc(activeLesson.videoUrl);
                  }}
                >
                  Retry Stream
                </Button>
              </div>
            ) : (
              <video
                ref={videoRef}
                src={videoSrc}
                className="h-full w-full object-contain cursor-pointer"
                onClick={togglePlay}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onLoadedMetadata={handleLoadedMetadata}
                onTimeUpdate={handleTimeUpdate}
                onEnded={handleVideoEnded}
                onError={handleVideoError}
                playsInline
                preload="metadata"
              />
            )}

            {/* Resume Banner */}
            {resumeBanner && !isPlaying && !videoError && (
              <div className="absolute left-4 top-4 flex items-center gap-2.5 rounded-xl border border-white/15 bg-navy-950/85 px-3.5 py-2 text-xs text-white backdrop-blur-md">
                <Clock className="h-3.5 w-3.5 text-accent-300" />
                <span>Resuming from {formatPlaybackTime(resumeBanner)}</span>
                <button
                  type="button"
                  onClick={() => {
                    if (videoRef.current) videoRef.current.currentTime = 0;
                    setCurrentTime(0);
                    savePlaybackPosition(course.id, activeLesson.id, 0);
                    setResumeBanner(null);
                  }}
                  className="font-semibold text-accent-300 hover:underline"
                >
                  Start over
                </button>
              </div>
            )}

            {/* Center Play Button Overlay when paused */}
            {!isPlaying && !videoError && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label="Play video"
                className="absolute flex h-16 w-16 items-center justify-center rounded-full bg-brand-600/95 text-white shadow-elevated transition-transform hover:scale-105"
              >
                <Play className="ml-1 h-7 w-7 fill-current" />
              </button>
            )}

            {/* Custom Controls Bar */}
            {!videoError && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-4 pb-3 pt-10">
                {/* Seek bar */}
                <input
                  type="range"
                  min={0}
                  max={duration || 0}
                  step={0.1}
                  value={Math.min(currentTime, duration || 0)}
                  onChange={handleSeek}
                  aria-label="Seek video"
                  className="w-full h-1.5 cursor-pointer accent-brand-500 rounded-lg"
                />

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-white">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                      className="rounded-lg p-1.5 hover:bg-white/15"
                    >
                      {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSkip(-10)}
                      aria-label="Rewind 10 seconds"
                      className="rounded-lg p-1.5 hover:bg-white/15"
                      title="Back 10s"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSkip(10)}
                      aria-label="Forward 10 seconds"
                      className="rounded-lg p-1.5 hover:bg-white/15"
                      title="Forward 10s"
                    >
                      <RotateCw className="h-4 w-4" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setIsMuted((prev) => !prev)}
                        aria-label={isMuted ? 'Unmute' : 'Mute'}
                        className="rounded-lg p-1.5 hover:bg-white/15"
                      >
                        {isMuted || volume === 0 ? (
                          <VolumeX className="h-4 w-4" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={isMuted ? 0 : volume}
                        onChange={(e) => {
                          setVolume(Number(e.target.value));
                          setIsMuted(false);
                        }}
                        aria-label="Volume"
                        className="hidden sm:block w-16 h-1 accent-accent-400 cursor-pointer"
                      />
                    </div>

                    <span className="text-xs font-medium tabular-nums text-slate-200">
                      {formatPlaybackTime(currentTime)} / {formatPlaybackTime(duration)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={playbackRate}
                      onChange={(e) => setPlaybackRate(Number(e.target.value))}
                      aria-label="Playback speed"
                      className="rounded-lg border border-white/20 bg-black/50 px-2 py-1 text-xs font-semibold text-white focus:outline-none"
                    >
                      {PLAYBACK_SPEEDS.map((speed) => (
                        <option key={speed} value={speed} className="bg-navy-900">
                          {speed}x
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={handleFullscreen}
                      aria-label="Fullscreen"
                      className="rounded-lg p-1.5 hover:bg-white/15"
                    >
                      <Maximize className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Enrollment notice if previewing while not enrolled */}
          {!enrolled && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-200 bg-brand-50 px-6 py-3 text-xs text-brand-900 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-200">
              <span className="flex items-center gap-2 font-medium">
                <Sparkles className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                Enroll to save your video playback position, completion status, and unlock quizzes.
              </span>
              <Button size="sm" variant="primary" onClick={() => enrollCourse(course.id)}>
                Enroll Free / Now
              </Button>
            </div>
          )}

          {/* Lesson Action Bar + Info Tabs */}
          <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="brand">{activeLesson.module}</Badge>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="h-3.5 w-3.5" /> {formatMinutes(activeLesson.durationMin)}
                  </span>
                </div>
                <h1 className="mt-2.5 text-xl font-bold tracking-tight text-navy-900 sm:text-2xl dark:text-white">
                  {activeLesson.title}
                </h1>
              </div>

              {enrolled && (
                <Button
                  size="sm"
                  variant={isLessonComplete ? 'accent' : 'primary'}
                  onClick={() => toggleLessonComplete(course.id, activeLesson.id)}
                  className="shrink-0"
                >
                  {isLessonComplete ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" /> Completed
                    </>
                  ) : (
                    <>
                      <Circle className="h-4 w-4" /> Mark as Complete
                    </>
                  )}
                </Button>
              )}
            </div>

            {/* Prev / Next Navigation */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-slate-200 py-3.5 dark:border-navy-800">
              <Button
                variant="outline"
                size="sm"
                disabled={!prevLesson}
                onClick={() => prevLesson && goToLesson(prevLesson)}
              >
                <ChevronLeft className="h-4 w-4" /> Previous Lesson
              </Button>

              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                {currentLessonIndex + 1} / {course.lessons.length}
              </span>

              {nextLesson ? (
                <Button variant="secondary" size="sm" onClick={() => goToLesson(nextLesson)}>
                  Next Lesson <ChevronRight className="h-4 w-4" />
                </Button>
              ) : quiz ? (
                <Link to={`/courses/${course.id}/quiz`}>
                  <Button variant="accent" size="sm">
                    <ClipboardCheck className="h-4 w-4" /> Take Final Quiz
                  </Button>
                </Link>
              ) : null}
            </div>

            {/* Tabs */}
            <div className="mt-6 flex items-center gap-4 border-b border-slate-200 dark:border-navy-800">
              {[
                { id: 'overview', label: 'Lesson Overview', icon: FileText },
                { id: 'assessment', label: 'Assessment & Certificate', icon: Award },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 border-b-2 pb-3 text-sm font-semibold transition-colors ${
                      activeTab === tab.id
                        ? 'border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400'
                        : 'border-transparent text-slate-500 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab === 'overview' ? (
              <div className="mt-5 space-y-4">
                <div className="surface-card p-5">
                  <h2 className="text-sm font-bold text-navy-900 dark:text-white">About this lesson</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeLesson.summary}
                  </p>
                </div>
                <div className="surface-card p-5">
                  <h3 className="text-sm font-bold text-navy-900 dark:text-white">Skills covered</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {course.skills.map((skill) => (
                      <Badge key={skill} tone="navy">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="surface-card p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-navy-900 dark:text-white">Final Quiz</h3>
                    <Badge tone={eligibility?.quizPassed ? 'teal' : 'brand'}>
                      {eligibility?.quizPassed
                        ? `Passed (${eligibility.bestScore}%)`
                        : `${quiz?.questions.length || 0} Questions`}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Score at least {quiz?.passPercentage || 70}% to pass the assessment and satisfy
                    the certificate quiz requirement.
                  </p>
                  {quiz && (
                    <Link to={`/courses/${course.id}/quiz`} className="mt-4 block">
                      <Button variant={eligibility?.quizPassed ? 'outline' : 'primary'} size="sm" className="w-full">
                        <ClipboardCheck className="h-4 w-4" />
                        {eligibility?.quizPassed ? 'Review / Retake Quiz' : 'Start Assessment Quiz'}
                      </Button>
                    </Link>
                  )}
                </div>

                <div className="surface-card p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-navy-900 dark:text-white">Certificate</h3>
                    <Badge tone={eligibility?.certificate || eligibility?.isEligible ? 'teal' : 'slate'}>
                      {eligibility?.certificate
                        ? 'Earned'
                        : eligibility?.isEligible
                        ? 'Ready to Claim'
                        : 'In Progress'}
                    </Badge>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2
                        className={`h-3.5 w-3.5 ${
                          eligibility?.lessonsCompleted ? 'text-accent-600' : 'text-slate-300'
                        }`}
                      />
                      All lessons completed ({progressStats.completedCount}/{progressStats.totalCount})
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2
                        className={`h-3.5 w-3.5 ${
                          eligibility?.quizPassed ? 'text-accent-600' : 'text-slate-300'
                        }`}
                      />
                      Assessment quiz passed (70%+)
                    </li>
                  </ul>
                  <Link to="/certificates" className="mt-4 block">
                    <Button variant="outline" size="sm" className="w-full">
                      <Award className="h-4 w-4" /> Open My Certificates
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Desktop Curriculum Sidebar */}
        {sidebarOpen && (
          <aside className="hidden lg:block w-80 xl:w-96 shrink-0 border-l border-slate-200 bg-white dark:border-navy-800 dark:bg-navy-900">
            <div className="sticky top-14 h-[calc(100vh-3.5rem)]">
              {curriculumContent}
            </div>
          </aside>
        )}
      </div>

      {/* Mobile Curriculum Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="fixed inset-y-0 right-0 w-80 max-w-[90vw] bg-white shadow-elevated dark:bg-navy-900 animate-slide-in">
            {curriculumContent}
          </aside>
        </div>
      )}
    </div>
  );
}
