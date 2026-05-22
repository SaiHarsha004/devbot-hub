'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { registerUser } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Bot, Loader2 } from 'lucide-react';

export default function RegisterPage() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const router = useRouter();
    const { login } = useAuthStore();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const data = await registerUser({ username, email, password });
            if (data.success) {
                login(data.data, data.token);
                router.push('/');
            }
        } catch (err: unknown) {
            const axiosMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
            setError(axiosMsg ?? (err instanceof Error ? err.message : 'Failed to register'));
            setTimeout(() => setError(''), 4000);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-[calc(100vh-4rem)] w-full items-center justify-center px-4 py-8 sm:py-10">
            <div className="w-full max-w-md space-y-6 sm:space-y-8 rounded-xl border border-border bg-card p-5 sm:p-8 shadow-lg shadow-black/20 overflow-hidden">
                <div className="text-center">
                    <Bot className="mx-auto h-8 w-8 sm:h-12 sm:w-12 text-primary" />
                    <h2 className="mt-4 sm:mt-6 text-xl sm:text-3xl font-bold tracking-tight text-foreground">
                        Create an account
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground break-words">
                        Join the DevBot Hub community
                    </p>
                </div>

                <form className="mt-8 space-y-6 w-full" onSubmit={handleSubmit}>
                    {error && (
                        <div className="rounded-md bg-destructive/10 p-3 flex justify-center border border-destructive/20 text-center break-words">
                            <p className="text-sm text-destructive font-medium">{error}</p>
                        </div>
                    )}

                    <div className="space-y-4">
                        <div className="w-full">
                            <label className="block text-sm font-medium text-foreground mb-1">
                                Username
                            </label>
                            <input
                                type="text"
                                required
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="block w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary sm:text-sm"
                                placeholder="johndoe"
                            />
                        </div>
                        <div className="w-full">
                            <label className="block text-sm font-medium text-foreground mb-1">
                                Email address
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="block w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary sm:text-sm"
                                placeholder="developer@example.com"
                            />
                        </div>
                        <div className="w-full">
                            <label className="block text-sm font-medium text-foreground mb-1">
                                Password
                            </label>
                            <input
                                type="password"
                                required
                                minLength={6}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="block w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary sm:text-sm"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full justify-center rounded-md bg-primary px-4 py-2 h-10 items-center text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Sign up'}
                    </button>

                    <p className="text-center text-sm text-muted-foreground">
                        Already have an account?{' '}
                        <Link href="/login" className="font-medium text-primary hover:text-primary/80 transition-colors">
                            Log in
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
