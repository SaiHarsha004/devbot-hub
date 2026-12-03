'use client';

import { useState, useId } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { registerUser } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Bot, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { BackgroundBeamsWithCollision } from '@/components/ui/background-beams-with-collision';
import { toast } from 'sonner';

export default function RegisterPage() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const usernameId = useId();
    const emailId = useId();
    const passwordId = useId();
    const passwordHintId = useId();

    const router = useRouter();
    const { login } = useAuthStore();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const data = await registerUser({ username: username.trim(), email: email.trim(), password });
            if (data.success) {
                login(data.data, data.token);
                toast.success('Account created!', { description: `Welcome to DevBot Hub, ${data.data.username}` });
                router.push('/');
            }
        } catch (err: unknown) {
            const axiosMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
            setError(axiosMsg ?? (err instanceof Error ? err.message : 'Failed to register'));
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
                        Create an account
                    </h1>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                        Join the DevBot Hub community
                    </p>
                </div>

                <form className="space-y-5 w-full" onSubmit={handleSubmit}>
                    {error && (
                        <div role="alert" className="rounded-lg bg-destructive/10 p-3 border border-destructive/25 text-center">
                            <p className="text-sm text-destructive font-medium">{error}</p>
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label htmlFor={usernameId} className="block text-sm font-medium text-foreground mb-1.5">
                                Username
                            </label>
                            <Input
                                id={usernameId}
                                name="username"
                                type="text"
                                autoComplete="username"
                                autoCorrect="off"
                                autoCapitalize="none"
                                spellCheck={false}
                                required
                                minLength={3}
                                maxLength={30}
                                value={username}
                                onChange={(e) => { setUsername(e.target.value); if (error) setError(''); }}
                                placeholder="dev_architect"
                            />
                        </div>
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
                                onChange={(e) => { setEmail(e.target.value); if (error) setError(''); }}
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
                                    autoComplete="new-password"
                                    aria-describedby={passwordHintId}
                                    required
                                    minLength={6}
                                    value={password}
                                    onChange={(e) => { setPassword(e.target.value); if (error) setError(''); }}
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
                            <p id={passwordHintId} className="mt-1 text-xs text-muted-foreground">
                                Must be at least 6 characters.
                            </p>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full justify-center rounded-lg bg-primary px-4 py-2.5 h-10 items-center text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                        {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : 'Sign up'}
                    </button>

                    <p className="text-center text-sm text-muted-foreground">
                        Already have an account?{' '}
                        <Link href="/login" className="font-semibold text-primary hover:underline">
                            Log in
                        </Link>
                    </p>
                </form>
            </div>
        </BackgroundBeamsWithCollision>
    );
}
