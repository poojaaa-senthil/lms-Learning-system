import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  MapPin,
  Calendar,
  Pencil,
  Save,
  X,
  BookOpen,
  CheckCircle2,
  Clock,
  Award,
  Settings,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLearning } from '../context/LearningContext';
import { useToast } from '../context/ToastContext';
import { Avatar, AVATAR_COLORS } from '../components/common/Avatar';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const COLOR_OPTIONS = Object.keys(AVATAR_COLORS);

export function ProfilePage() {
  useDocumentTitle('Profile');
  const { user, updateProfile } = useAuth();
  const { stats, enrolledCourses } = useLearning();
  const { addToast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    role: user?.role || '',
    location: user?.location || '',
    bio: user?.bio || '',
    avatarColor: user?.avatarColor || 'indigo',
  });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
        role: user.role || '',
        location: user.location || '',
        bio: user.bio || '',
        avatarColor: user.avatarColor || 'indigo',
      });
    }
  }, [user]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      addToast('Name cannot be empty.', 'warning');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      addToast('Please enter a valid email address.', 'warning');
      return;
    }
    updateProfile({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      role: form.role.trim() || 'Learner',
      location: form.location.trim(),
      bio: form.bio.trim(),
      avatarColor: form.avatarColor,
    });
    setIsEditing(false);
    addToast('Profile updated and saved locally.', 'success');
  };

  const joinedLabel = user?.joinedAt
    ? new Date(user.joinedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'Recently';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Account
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl dark:text-white">
            Student Profile
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {!isEditing ? (
            <Button variant="primary" size="sm" onClick={() => setIsEditing(true)}>
              <Pencil className="h-3.5 w-3.5" /> Edit Profile
            </Button>
          ) : (
            <Button variant="outline" size="sm" onClick={() => setIsEditing(false)}>
              <X className="h-3.5 w-3.5" /> Cancel
            </Button>
          )}
          <Link to="/settings">
            <Button variant="outline" size="sm">
              <Settings className="h-3.5 w-3.5" /> Settings
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Profile Card */}
      <div className="surface-card overflow-hidden">
        <div className="h-32 banner-glow relative">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
        </div>

        <div className="px-6 pb-6">
          <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <Avatar
                name={isEditing ? form.name : user?.name}
                color={isEditing ? form.avatarColor : user?.avatarColor}
                size="xl"
                className="-mt-10 ring-4 ring-white dark:ring-navy-900 shadow-card"
              />
              <div className="pt-3 pb-0.5">
                <h2 className="font-display text-xl font-bold text-navy-900 dark:text-white leading-tight">
                  {user?.name}
                </h2>
                <p className="mt-0.5 text-sm font-medium text-brand-600 dark:text-brand-400">
                  {user?.role}
                </p>
              </div>
            </div>
            <Badge tone="teal" className="self-start sm:self-end sm:mb-1">
              {user?.preferences?.learningFocus || 'Web Development'} Track
            </Badge>
          </div>

          {!isEditing ? (
            <div className="mt-6 space-y-5">
              <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {user?.bio || 'No bio added yet. Click Edit Profile to introduce yourself.'}
              </p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-2">
                  <Mail className="h-4 w-4 text-slate-400" />
                  {user?.email}
                </span>
                {user?.location && (
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {user.location}
                  </span>
                )}
                <span className="inline-flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  Joined {joinedLabel}
                </span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="mt-6 space-y-5 border-t border-slate-100 pt-6 dark:border-navy-800">
              <div>
                <span className="label-text">Avatar Theme</span>
                <div className="flex flex-wrap items-center gap-2.5">
                  {COLOR_OPTIONS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, avatarColor: color }))}
                      className={`h-8 w-8 rounded-full transition-transform ${AVATAR_COLORS[color]} ${
                        form.avatarColor === color
                          ? 'scale-110 ring-2 ring-offset-2 ring-brand-500 dark:ring-offset-navy-900'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                      aria-label={`Select ${color} avatar color`}
                    />
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="prof-name" className="label-text">Full Name</label>
                  <input
                    id="prof-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="prof-email" className="label-text">Email Address</label>
                  <input
                    id="prof-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="prof-role" className="label-text">Role / Track Title</label>
                  <input
                    id="prof-role"
                    type="text"
                    value={form.role}
                    onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
                    className="input-field"
                    placeholder="e.g. Frontend Developer Intern"
                  />
                </div>
                <div>
                  <label htmlFor="prof-location" className="label-text">Location</label>
                  <input
                    id="prof-location"
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
                    className="input-field"
                    placeholder="City, Country"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="prof-bio" className="label-text">Bio</label>
                <textarea
                  id="prof-bio"
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
                  className="input-field resize-none"
                  placeholder="Share your learning goals and background..."
                />
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <Button variant="outline" type="button" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit">
                  <Save className="h-4 w-4" /> Save Changes
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Learning Summary + Next Milestone Preview */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="surface-card p-6 lg:col-span-7">
          <h3 className="text-base font-bold text-navy-900 dark:text-white">
            Learning Snapshot
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="surface-muted p-4">
              <BookOpen className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              <p className="mt-2 text-2xl font-bold text-navy-900 dark:text-white tabular-nums">
                {stats.totalEnrolled}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Enrolled courses</p>
            </div>
            <div className="surface-muted p-4">
              <CheckCircle2 className="h-4 w-4 text-accent-600 dark:text-accent-400" />
              <p className="mt-2 text-2xl font-bold text-navy-900 dark:text-white tabular-nums">
                {stats.completedLessons}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Lessons completed</p>
            </div>
            <div className="surface-muted p-4">
              <Clock className="h-4 w-4 text-navy-700 dark:text-slate-300" />
              <p className="mt-2 text-2xl font-bold text-navy-900 dark:text-white tabular-nums">
                {stats.learningHours}h
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total hours logged</p>
            </div>
          </div>

          {enrolledCourses.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Active Focus
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {enrolledCourses.map((c) => (
                  <Link key={c.id} to={`/courses/${c.id}`}>
                    <Badge tone={c.progressStats.isCompleted ? 'teal' : 'brand'} className="hover:opacity-80">
                      {c.title.split(':')[0]} · {c.progressStats.percentage}%
                    </Badge>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="surface-card p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-navy-900 dark:text-white">
              Certificates & Assessments
            </h3>
            <Badge tone={stats.certificatesEarned > 0 ? 'teal' : 'brand'}>
              <Award className="h-3 w-3" /> {stats.certificatesEarned} Earned
            </Badge>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Track passed assessments, preview issued certificates, and export verified PDF
            credentials directly from your learning portal.
          </p>
          <div className="surface-muted mt-4 grid grid-cols-2 gap-3 p-4 text-xs">
            <div>
              <p className="text-slate-500 dark:text-slate-400">Quizzes Passed</p>
              <p className="mt-0.5 text-lg font-bold text-navy-900 dark:text-white tabular-nums">
                {stats.quizzesPassed}
              </p>
            </div>
            <div>
              <p className="text-slate-500 dark:text-slate-400">Avg Quiz Score</p>
              <p className="mt-0.5 text-lg font-bold text-accent-600 dark:text-accent-400 tabular-nums">
                {stats.totalQuizAttempts > 0 ? `${stats.averageQuizScore}%` : '—'}
              </p>
            </div>
          </div>
          <Link to="/certificates" className="mt-4 block">
            <Button variant="primary" size="sm" className="w-full">
              <Award className="h-4 w-4" /> Open My Certificates
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
