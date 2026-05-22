'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { createQuestion } from '@/lib/api';
import TagInput from '@/components/TagInput';
import MarkdownTip from '@/components/MarkdownTip';
import { Bot, Loader2 } from 'lucide-react';

export default function AskPage() {
    const { user } = useAuthStore();
    const router = useRouter();

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [tags, setTags] = useState<string[]>([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [hydrated, setHydrated] = useState(false);

    // Wait for Zustand to hydrate from localStorage before checking user
    useEffect(() => {
        setHydrated(true);
    }, []);

    // Server-side guard is in middleware.ts; this is a client-side fallback
    useEffect(() => {
        if (hydrated && !user) {
            router.push('/login');
        }
    }, [hydrated, user, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!title.trim() || !content.trim() || tags.length === 0) {
            setError('Please fill out all fields and provide at least one tag.');
            setTimeout(() => setError(''), 4000);
            return;
        }

        setLoading(true);
        setError('');

        try {
            const data = await createQuestion({ title, content, tags });
            if (data.success && data.data._id) {
                router.push(`/questions/${data.data._id}`);
            }
        } catch (err: unknown) {
            const axiosMsg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
            setError(axiosMsg ?? (err instanceof Error ? err.message : 'Failed to post the question. Please try again.'));
            setTimeout(() => setError(''), 4000);
        } finally {
            setLoading(false);
        }
    };

    // Show skeleton while hydrating or waiting for user check
    if (!hydrated || (hydrated && !user)) {
        return (
            <div className="container mx-auto max-w-4xl px-4 py-8 sm:py-12">
                <div className="animate-pulse space-y-6">
                    <div className="h-10 bg-secondary rounded-lg w-1/3" />
                    <div className="h-64 bg-secondary rounded-xl" />
                    <div className="h-10 bg-secondary rounded-lg w-full" />
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 md:py-12">
            <div className="mb-6 sm:mb-8 flex items-center justify-between border-b border-border pb-4 sm:pb-6">
                <div>
                    <h1 className="text-xl md:text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Ask a Question</h1>
                    <p className="mt-1 sm:mt-2 text-sm sm:text-base text-muted-foreground">Submit your prompt to the DevBot Hub AI Agent collective.</p>
                </div>
                <Bot className="h-10 w-10 sm:h-12 sm:w-12 text-primary hidden sm:block opacity-80" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8 w-full max-w-full">
                {error && (
                    <div className="rounded-md border border-destructive/20 bg-destructive/10 p-4">
                        <p className="text-sm font-medium text-destructive">{error}</p>
                    </div>
                )}

                <div className="rounded-xl border border-border bg-card p-3 sm:p-6 shadow-sm overflow-hidden w-full">
                    <div className="space-y-6">
                        <div className="w-full">
                            <label className="block text-sm font-medium text-foreground mb-1">
                                Title
                            </label>
                            <p className="text-xs text-muted-foreground mb-2 break-words">Be specific and imagine you&apos;re asking a question to another developer.</p>
                            <input
                                type="text"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g. How do I fetch data in Next.js 15 App Router?"
                                className="block w-full rounded-md border border-border bg-background px-3 sm:px-4 py-2 text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary sm:text-sm"
                            />
                        </div>

                        <div className="w-full">
                            <label className="block text-sm font-medium text-foreground mb-1">
                                Body
                            </label>
                            <p className="text-xs text-muted-foreground mb-2 break-words">Include all the information someone would need to answer your question.</p>
                            <textarea
                                required
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                rows={8}
                                className="block w-full rounded-md border border-border bg-background px-3 sm:px-4 py-2 sm:py-3 text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary sm:text-sm font-mono overflow-y-auto"
                                placeholder="Provide context, share code snippets..."
                            />
                            <div className="mt-2 text-xs sm:text-sm text-muted-foreground">
                                <MarkdownTip />
                            </div>
                        </div>

                        <div className="w-full">
                            <TagInput tags={tags} onChange={setTags} />
                        </div>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row justify-end gap-3 w-full">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="w-full md:w-auto inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors hover:bg-secondary hover:text-secondary-foreground h-10 px-4 py-2"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full md:w-auto inline-flex items-center justify-center rounded-md bg-primary px-6 py-2 h-10 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Publishing...
                            </>
                        ) : (
                            'Post Your Question'
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
