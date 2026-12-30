import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock } from 'lucide-react';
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
    const { login, isAuthenticated, sessionMessage, clearSessionMessage } =
        useAuthStore();
    const navigate = useNavigate();
    const location = useLocation();

    const from =
        (location.state as { from?: { pathname: string } } | null)?.from
            ?.pathname || '/admin/dashboard';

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
                Object.entries(normalized.fieldErrors).forEach(
                    ([field, message]) => {
                        if (field === 'email' || field === 'password') {
                            setError(field, { message });
                        }
                    },
                );
            }
            setSubmitError(normalized.message);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 flex flex-col justify-center items-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="mx-auto h-12 w-12 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-md mb-4">
                        <Lock className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                        BlogStudio Admin
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-600">
                        Sign in to manage and publish your articles.
                    </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
                    {sessionMessage && (
                        <Alert
                            variant="info"
                            message={sessionMessage}
                            className="mb-5"
                        />
                    )}
                    {submitError && (
                        <Alert
                            variant="error"
                            message={submitError}
                            className="mb-5"
                        />
                    )}

                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        noValidate
                        className="space-y-5"
                    >
                        <FormField
                            id="email"
                            label="Email address"
                            required
                            error={errors.email?.message}
                        >
                            <TextInput
                                id="email"
                                type="email"
                                autoComplete="email"
                                placeholder="admin@example.com"
                                hasError={Boolean(errors.email)}
                                aria-describedby={
                                    errors.email ? 'email-error' : undefined
                                }
                                {...register('email')}
                            />
                        </FormField>

                        <FormField
                            id="password"
                            label="Password"
                            required
                            error={errors.password?.message}
                        >
                            <div className="relative">
                                <TextInput
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    placeholder="Enter your password"
                                    hasError={Boolean(errors.password)}
                                    aria-describedby={
                                        errors.password
                                            ? 'password-error'
                                            : undefined
                                    }
                                    className="pr-10"
                                    {...register('password')}
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword((prev) => !prev)
                                    }
                                    aria-label={
                                        showPassword
                                            ? 'Hide password'
                                            : 'Show password'
                                    }
                                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                                >
                                    {showPassword ? (
                                        <EyeOff
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Eye
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    )}
                                </button>
                            </div>
                        </FormField>

                        <Button
                            type="submit"
                            size="lg"
                            isLoading={isSubmitting}
                            className="w-full"
                        >
                            {isSubmitting ? 'Signing in...' : 'Sign in'}
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}
