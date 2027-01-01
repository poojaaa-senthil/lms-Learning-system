import { Link } from 'react-router-dom';
import { Logo } from '../common/Logo';

export function Footer() {
  return (
    <footer className="border-t border-[#E8ECF4] bg-white dark:border-navy-800 dark:bg-navy-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Learn Smarter. Grow Faster. An interactive learning platform designed to help students
              and developers organize courses, measure real progress, and build career-ready skills.
            </p>
            <p className="mt-4 inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-500 dark:border-navy-800 dark:bg-navy-900 dark:text-slate-400">
              Frontend Portfolio Demo · Local Storage Persistence
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-navy-900 dark:text-white">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/courses" className="hover:text-brand-600 dark:hover:text-brand-400">
                  Explore Courses
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-brand-600 dark:hover:text-brand-400">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link to="/my-learning" className="hover:text-brand-600 dark:hover:text-brand-400">
                  My Learning
                </Link>
              </li>
              <li>
                <Link to="/analytics" className="hover:text-brand-600 dark:hover:text-brand-400">
                  Learning Analytics
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-navy-900 dark:text-white">
              Account
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/login" className="hover:text-brand-600 dark:hover:text-brand-400">
                  Log in
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-brand-600 dark:hover:text-brand-400">
                  Create account
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-brand-600 dark:hover:text-brand-400">
                  Profile
                </Link>
              </li>
              <li>
                <Link to="/settings" className="hover:text-brand-600 dark:hover:text-brand-400">
                  Settings
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row dark:border-navy-800 dark:text-slate-400">
          <p>© {new Date().getFullYear()} LearnSphere LMS. Built with React, Vite & Tailwind CSS.</p>
          <p>Milestone v0.8 · Video Player, Quiz Engine & Certificates</p>
        </div>
      </div>
    </footer>
  );
}
