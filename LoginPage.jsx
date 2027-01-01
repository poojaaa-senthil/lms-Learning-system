import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Logo } from '../components/common/Logo';
import { Button } from '../components/common/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function LoginPage() {
  useDocumentTitle('Log In');
  const { login, loginAsDemo, demoCredentials } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      const result = login({ email, password });
      setIsSubmitting(false);
      if (result.success) {
        addToast(`Welcome back, ${result.user.name.split(' ')[0]}!`, 'success');
        navigate(redirectPath, { replace: true });
      } else {
        setError(result.error);
      }
    }, 250);
  };

  const handleDemoLogin = () => {
    loginAsDemo();
    addToast('Signed in with the demo student account.', 'success');
    navigate(redirectPath, { replace: true });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-16 animate-fade-in">
      <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card lg:grid-cols-12 dark:border-navy-800 dark:bg-navy-900">
        {/* Brand Side Panel */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between banner-glow p-10 text-white">
          <div>
            <Logo light />
            <h2 className="mt-10 text-2xl font-bold leading-tight">
              Pick up right where you left off.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Track your courses, manage goals, and visualize study patterns inside one focused
              student workspace.
            </p>

            <ul className="mt-8 space-y-3 text-sm text-slate-200">
              {[
                'Real-time lesson progress tracking',
                'Interactive Recharts learning analytics',
                'Wishlist & enrollment management',
                'Instant dark & light theme preferences',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/10 bg-navy-800/70 p-4 text-xs text-slate-300">
            <p className="font-semibold text-white">Portfolio Demo Mode</p>
            <p className="mt-1 leading-relaxed text-slate-400">
              Authentication is simulated client-side with Local Storage for demonstration purposes
              (not production security).
            </p>
          </div>
        </div>

        {/* Form Side Panel */}
        <div className="p-6 sm:p-10 lg:col-span-7">
          <div className="max-w-md mx-auto">
            <h1 className="text-2xl font-bold tracking-tight text-navy-900 dark:text-white">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Sign in to continue your learning journey on LearnSphere.
            </p>

            {/* Quick demo box */}
            <div className="mt-6 rounded-2xl border border-brand-200/70 bg-brand-50/70 p-4 dark:border-brand-500/25 dark:bg-brand-500/10">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xs">
                  <p className="font-bold text-brand-900 dark:text-brand-200">Demo Student Account</p>
                  <p className="mt-0.5 text-brand-700/90 dark:text-brand-300/90 font-mono">
                    {demoCredentials.email}
                  </p>
                </div>
                <Button size="sm" variant="primary" onClick={handleDemoLogin} className="shrink-0">
                  One-Click Demo
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="login-email" className="label-text">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-field pl-10"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="label-text">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="input-field pl-10 pr-10"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setEmail(demoCredentials.email);
                    setPassword(demoCredentials.password);
                    setError('');
                  }}
                  className="font-medium text-brand-600 hover:underline dark:text-brand-400"
                >
                  Auto-fill demo credentials
                </button>
                <span className="text-slate-400">Simulated local auth</span>
              </div>

              <Button
                type="submit"
                size="lg"
                variant="secondary"
                disabled={isSubmitting}
                className="w-full"
              >
                {isSubmitting ? 'Signing in...' : 'Sign in to LearnSphere'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
              New to LearnSphere?{' '}
              <Link
                to="/register"
                className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
