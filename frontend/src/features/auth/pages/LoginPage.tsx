import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { Alert } from '../../../components/common/Alert';
import { Button } from '../../../components/common/Button';
import { FormField } from '../../../components/forms/FormField';
import { TextInput } from '../../../components/forms/TextInput';
import { normalizeApiError } from '../../../services/error-handler';
import { loginSchema, type LoginFormValues } from '../schemas/auth.schema';
import { useAuthStore } from '../store/auth.store';

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { login, isAuthenticated, sessionMessage, clearSessionMessage } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const from =
    (location.state as { from?: { pathname: string } } | null)?.from?.pathname ||
    '/admin/dashboard';

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitError(null);
    clearSessionMessage();
    try {
      await login(values);
      navigate(from, { replace: true });
    } catch (err) {
      const normalized = normalizeApiError(err);
      if (normalized.fieldErrors) {
        Object.entries(normalized.fieldErrors).forEach(([field, message]) => {
          if (field === 'email' || field === 'password') {
            setError(field, { message });
          }
        });
      }
      setSubmitError(normalized.message);
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 flex flex-col justify-center items-center p-4 overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 bg-dot-pattern opacity-40"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-brand-100/60 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-indigo-100/60 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-br from-brand-600 to-indigo-700 text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-brand-600/25 mb-4">
            I
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Inkwell Admin</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Sign in to manage, draft, and publish your articles.
          </p>
        </div>

        <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-200/50 p-6 sm:p-8">
          {sessionMessage && <Alert variant="info" message={sessionMessage} className="mb-5" />}
          {submitError && <Alert variant="error" message={submitError} className="mb-5" />}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <FormField id="email" label="Email address" required error={errors.email?.message}>
              <TextInput
                id="email"
                type="email"
                autoComplete="email"
                placeholder="admin@example.com"
                hasError={Boolean(errors.email)}
                aria-describedby={errors.email ? 'email-error' : undefined}
                {...register('email')}
              />
            </FormField>

            <FormField id="password" label="Password" required error={errors.password?.message}>
              <div className="relative">
                <TextInput
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  hasError={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  className="pr-10"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </FormField>

            <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            Protected with HttpOnly JWT sessions
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/blogs"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to blogs
          </Link>
        </div>
      </div>
    </div>
  );
}
