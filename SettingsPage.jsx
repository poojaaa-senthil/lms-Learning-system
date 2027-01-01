import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, Bell, Sliders, LogOut, RotateCcw, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLearning } from '../context/LearningContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/common/Button';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

function ToggleSwitch({ checked, onChange, label, description }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div>
        <p className="text-sm font-semibold text-navy-900 dark:text-white">{label}</p>
        {description && (
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{description}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/30 ${
          checked ? 'bg-accent-600' : 'bg-slate-300 dark:bg-navy-700'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
            checked ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsPage() {
  useDocumentTitle('Settings');
  const navigate = useNavigate();
  const { user, updatePreferences, logout } = useAuth();
  const { isDark, setTheme } = useTheme();
  const { categories, resetDemoData } = useLearning();
  const { addToast } = useToast();
  const [showResetModal, setShowResetModal] = useState(false);

  const prefs = user?.preferences || {};
  const focusOptions = categories.filter((c) => c !== 'All');

  const handlePrefChange = (key, value, message) => {
    updatePreferences({ [key]: value });
    if (message) addToast(message, 'success');
  };

  const handleLogout = () => {
    logout();
    addToast('You have been signed out.', 'info');
    navigate('/');
  };

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          Preferences
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Customize your workspace appearance, learning targets, and notifications. Changes save
          automatically to Local Storage.
        </p>
      </div>

      {/* Theme Preferences */}
      <section className="surface-card p-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </div>
          <div>
            <h2 className="text-base font-bold text-navy-900 dark:text-white">Appearance</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose your preferred dashboard theme.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all ${
              !isDark
                ? 'border-brand-600 bg-brand-50/50 ring-2 ring-brand-500/20'
                : 'border-slate-200 hover:bg-slate-50 dark:border-navy-700 dark:hover:bg-navy-800'
            }`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 text-amber-500 shadow-sm">
              <Sun className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-navy-900 dark:text-white">Light Mode</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Clean white & light-grey surfaces</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all ${
              isDark
                ? 'border-brand-500 bg-brand-500/10 ring-2 ring-brand-500/20'
                : 'border-slate-200 hover:bg-slate-50 dark:border-navy-700 dark:hover:bg-navy-800'
            }`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 border border-navy-700 text-brand-300 shadow-sm">
              <Moon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-navy-900 dark:text-white">Dark Mode</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Deep navy workspace for low light</p>
            </div>
          </button>
        </div>
      </section>

      {/* Learning Preferences */}
      <section className="surface-card p-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-50 text-accent-600 dark:bg-accent-500/15 dark:text-accent-400">
            <Sliders className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-navy-900 dark:text-white">
              Learning Preferences
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Personalize your weekly target and recommended focus area.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pref-goal" className="label-text">
              Weekly Study Goal (Hours)
            </label>
            <input
              id="pref-goal"
              type="number"
              min={1}
              max={60}
              value={prefs.weeklyGoalHours || 10}
              onChange={(e) =>
                handlePrefChange('weeklyGoalHours', Math.max(1, Number(e.target.value) || 1))
              }
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="pref-time" className="label-text">
              Daily Reminder Time
            </label>
            <input
              id="pref-time"
              type="time"
              value={prefs.dailyReminderTime || '19:00'}
              onChange={(e) => handlePrefChange('dailyReminderTime', e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label htmlFor="pref-focus" className="label-text">
              Primary Focus Area
            </label>
            <select
              id="pref-focus"
              value={prefs.learningFocus || focusOptions[0]}
              onChange={(e) =>
                handlePrefChange('learningFocus', e.target.value, 'Focus area updated.')
              }
              className="input-field"
            >
              {focusOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pref-level" className="label-text">
              Current Skill Level
            </label>
            <select
              id="pref-level"
              value={prefs.skillLevel || 'Intermediate'}
              onChange={(e) =>
                handlePrefChange('skillLevel', e.target.value, 'Skill level updated.')
              }
              className="input-field"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section className="surface-card p-6">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-50 text-navy-700 dark:bg-navy-800 dark:text-slate-200">
            <Bell className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-navy-900 dark:text-white">Notifications</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Control which simulated learning updates appear in your preferences.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-navy-800">
          <ToggleSwitch
            label="Email Notifications"
            description="Receive enrollment confirmations and important course notices."
            checked={Boolean(prefs.emailNotifications)}
            onChange={(val) => handlePrefChange('emailNotifications', val)}
          />
          <ToggleSwitch
            label="Progress Reminders"
            description="Stay on pace toward your weekly study hour goal."
            checked={Boolean(prefs.progressReminders)}
            onChange={(val) => handlePrefChange('progressReminders', val)}
          />
          <ToggleSwitch
            label="Weekly Digest"
            description="Summary of completed lessons and upcoming milestones."
            checked={Boolean(prefs.weeklyDigest)}
            onChange={(val) => handlePrefChange('weeklyDigest', val)}
          />
          <ToggleSwitch
            label="Course Updates"
            description="Get notified when instructors add notes or revise lessons."
            checked={Boolean(prefs.courseUpdates)}
            onChange={(val) => handlePrefChange('courseUpdates', val)}
          />
        </div>
      </section>

      {/* Account & Data */}
      <section className="surface-card p-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-navy-900 dark:text-white">
              Account & Local Data
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Simulated authentication stores all state inside your browser&apos;s Local Storage.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button variant="outline" onClick={() => setShowResetModal(true)}>
            <RotateCcw className="h-4 w-4" /> Reset Learning Data
          </Button>
          <Button variant="danger" onClick={handleLogout}>
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>
      </section>

      <ConfirmModal
        isOpen={showResetModal}
        title="Reset learning data?"
        message="This will restore your enrolled courses, progress, goals, and weekly activity back to their default state."
        confirmLabel="Reset Data"
        onConfirm={() => {
          resetDemoData();
          setShowResetModal(false);
        }}
        onCancel={() => setShowResetModal(false)}
      />
    </div>
  );
}
