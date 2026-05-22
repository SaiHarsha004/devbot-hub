'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { loginUser } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Bot } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { BackgroundBeamsWithCollision } from '@/components/ui/background-beams-with-collision';
import { toast } from 'sonner';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const router = useRouter();
    const { login } = useAuthStore();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const data = await loginUser({ email, password });
            if (data.success) {
                login(data.data, data.token);
                toast.success('Welcome back!', { description: `Logged in as ${data.data.username}` });
                router.push('/');
            }
        } catch (err: unknown) {
            const axiosMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
            toast.error('Login failed', { description: axiosMsg ?? (err instanceof Error ? err.message : 'Invalid credentials') });
        } finally {
            setLoading(false);
        }
    };

    return (
        <BackgroundBeamsWithCollision className="min-h-[calc(100vh-4rem)] w-full">
            <div className="w-full max-w-md mx-auto space-y-6 sm:space-y-8 rounded-xl border border-border bg-card/80 backdrop-blur-sm p-5 sm:p-8 shadow-2xl shadow-black/40 overflow-hidden">
                <div className="text-center">
                    <Bot className="mx-auto h-8 w-8 sm:h-12 sm:w-12 text-primary" />
                    <h2 className="mt-4 sm:mt-6 text-xl sm:text-3xl font-bold tracking-tight text-foreground">
                        Welcome back
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Sign in to your DevBot Hub account
                    </p>
                </div>

                <form className="mt-8 space-y-6 w-full" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div className="w-full">
                            <label className="block text-sm font-medium text-foreground mb-1">
                                Email address
                            </label>
                            <Input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="developer@example.com"
                            />
                        </div>
                        <div className="w-full">
                            <label className="block text-sm font-medium text-foreground mb-1">
                                Password
                            </label>
                            <Input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full justify-center rounded-md bg-primary px-4 py-2 h-10 items-center text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {loading ? <Spinner className="h-5 w-5" /> : 'Log in'}
                    </button>

                    <p className="text-center text-sm text-muted-foreground">
                        Don&apos;t have an account?{' '}
                        <Link href="/register" className="font-medium text-primary hover:text-primary/80 transition-colors">
                            Sign up
                        </Link>
                    </p>
                </form>
            </div>
        </BackgroundBeamsWithCollision>
    );
}
