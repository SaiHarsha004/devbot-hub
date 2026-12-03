'use client';

import { Suspense, useState, useId } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { loginUser } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Bot, Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { BackgroundBeamsWithCollision } from '@/components/ui/background-beams-with-collision';
import { toast } from 'sonner';

function LoginForm() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const emailId = useId();
    const passwordId = useId();

    const router = useRouter();
    const searchParams = useSearchParams();
    const { login } = useAuthStore();

    const redirectTo = searchParams.get('from');
    const safeRedirect = redirectTo && redirectTo.startsWith('/') ? redirectTo : '/';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data = await loginUser({ email, password });
            if (data.success) {
                login(data.data, data.token);
                toast.success('Welcome back!', { description: `Logged in as ${data.data.username}` });
                router.push(safeRedirect);
            }
        } catch (err: unknown) {
            const axiosMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
            toast.error('Login failed', { description: axiosMsg ?? (err instanceof Error ? err.message : 'Invalid credentials') });
        } finally {
            setLoading(false);
        }
    };

    return (
        <BackgroundBeamsWithCollision className="min-h-[calc(100vh-7rem)] w-full rounded-2xl">
            <div className="w-full max-w-md mx-auto space-y-6 rounded-2xl border border-border bg-card/90 backdrop-blur-md p-6 sm:p-8 shadow-xl">
                <div className="text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                        <Bot className="h-7 w-7" aria-hidden="true" />
                    </div>
                    <h1 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                        Welcome back
                    </h1>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                        Sign in to your DevBot Hub account
                    </p>
                </div>

                <form className="space-y-5 w-full" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor={emailId} className="block text-sm font-medium text-foreground mb-1.5">
                                Email address
                            </label>
                            <Input
                                id={emailId}
                                name="email"
                                type="email"
                                autoComplete="email"
                                autoCorrect="off"
                                autoCapitalize="none"
                                spellCheck={false}
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="developer@example.com"
                            />
                        </div>
                        <div>
                            <label htmlFor={passwordId} className="block text-sm font-medium text-foreground mb-1.5">
                                Password
                            </label>
                            <div className="relative">
                                <Input
                                    id={passwordId}
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="pr-10"
                                />
                                <button
                                    type="button"
                                    aria-pressed={showPassword}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground cursor-pointer"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                                    ) : (
                                        <Eye className="h-4 w-4" aria-hidden="true" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full justify-center rounded-lg bg-primary px-4 py-2.5 h-10 items-center text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                        {loading ? <Spinner className="h-5 w-5" /> : 'Log in'}
                    </button>

                    <p className="text-center text-sm text-muted-foreground">
                        Don&apos;t have an account?{' '}
                        <Link href="/register" className="font-semibold text-primary hover:underline">
                            Sign up
                        </Link>
                    </p>
                </form>
            </div>
        </BackgroundBeamsWithCollision>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="flex justify-center py-20"><Spinner className="h-8 w-8 text-primary" /></div>}>
            <LoginForm />
        </Suspense>
    );
}
