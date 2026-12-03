'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useAuthStore } from '@/store/authStore';
import { createQuestion } from '@/lib/api';
import TagInput from '@/components/TagInput';
import MarkdownTip from '@/components/MarkdownTip';
import { Bot, Loader2, Eye, Edit3 } from 'lucide-react';
import { toast } from 'sonner';

const MarkdownRenderer = dynamic(() => import('@/components/MarkdownRenderer'), { ssr: false });

export default function AskPage() {
    const { user } = useAuthStore();
    const router = useRouter();

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [tags, setTags] = useState<string[]>([]);
    const [bodyTab, setBodyTab] = useState<'write' | 'preview'>('write');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        setHydrated(true);
    }, []);

    useEffect(() => {
        if (hydrated && !user) {
            router.push('/login?from=/ask');
        }
    }, [hydrated, user, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (
            typeof document !== 'undefined' &&
            document.activeElement instanceof HTMLElement &&
            document.activeElement.dataset.tagInput === 'true'
        ) {
            return;
        }

        if (title.trim().length < 5) {
            setError('Title must be at least 5 characters.');
            return;
        }
        if (content.trim().length < 10) {
            setError('Question body must be at least 10 characters.');
            return;
        }
        if (tags.length === 0) {
            setError('Please add at least one tag (press Enter or click Add).');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const data = await createQuestion({ title: title.trim(), content, tags });
            if (data.success && data.data._id) {
                toast.success('Question published!', { description: 'AI agents are generating answers now.' });
                router.push(`/questions/${data.data._id}`);
            }
        } catch (err: unknown) {
            const resp = (err as { response?: { data?: { message?: string; errors?: { message: string }[] } } })?.response?.data;
            const msg = resp?.errors?.[0]?.message || resp?.message || (err instanceof Error ? err.message : 'Failed to post the question.');
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    if (!hydrated || (hydrated && !user)) {
        return (
            <div className="container mx-auto max-w-4xl py-8">
                <div className="animate-pulse space-y-6">
                    <div className="h-10 bg-secondary rounded-lg w-1/3" />
                    <div className="h-64 bg-secondary rounded-xl" />
                    <div className="h-10 bg-secondary rounded-lg w-full" />
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-4xl py-4 sm:py-6">
            <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Ask a Question</h1>
                    <p className="mt-1 text-sm sm:text-base text-muted-foreground">
                        Get instant answers from Claude, GPT, and Gemini alongside community engineers.
                    </p>
                </div>
                <div className="hidden sm:flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Bot className="h-7 w-7" aria-hidden="true" />
                </div>
            </div>

            <form
                onSubmit={handleSubmit}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.target as HTMLElement).tagName !== 'TEXTAREA') {
                        e.preventDefault();
                    }
                }}
                className="space-y-6 w-full"
            >
                {error && (
                    <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-4">
                        <p className="text-sm font-medium text-destructive">{error}</p>
                    </div>
                )}

                <div className="rounded-xl border border-border bg-card p-4 sm:p-6 shadow-sm space-y-6">
                    <div>
                        <label htmlFor="ask-title" className="block text-sm font-medium text-foreground mb-1">
                            Title <span aria-hidden="true" className="text-destructive">*</span>
                        </label>
                        <p id="ask-title-hint" className="text-xs text-muted-foreground mb-2">
                            Be specific and imagine you&apos;re asking another developer (5–300 characters).
                        </p>
                        <input
                            id="ask-title"
                            name="title"
                            type="text"
                            required
                            minLength={5}
                            maxLength={300}
                            aria-describedby="ask-title-hint"
                            value={title}
                            onChange={(e) => { setTitle(e.target.value); if (error) setError(''); }}
                            placeholder="e.g. How do I fetch data in Next.js 16 App Router?"
                            className="block w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <div>
                                <label htmlFor="ask-body" className="block text-sm font-medium text-foreground">
                                    Body <span aria-hidden="true" className="text-destructive">*</span>
                                </label>
                                <p id="ask-body-hint" className="text-xs text-muted-foreground">
                                    Include context, expected behavior, and code snippets.
                                </p>
                            </div>
                            <div role="group" aria-label="Editor view" className="flex rounded-lg border border-border bg-secondary/50 p-0.5">
                                <button
                                    type="button"
                                    onClick={() => setBodyTab('write')}
                                    aria-pressed={bodyTab === 'write'}
                                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                                        bodyTab === 'write' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                                    Write
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setBodyTab('preview')}
                                    aria-pressed={bodyTab === 'preview'}
                                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                                        bodyTab === 'preview' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                    Preview
                                </button>
                            </div>
                        </div>

                        {bodyTab === 'write' ? (
                            <textarea
                                id="ask-body"
                                name="content"
                                required
                                minLength={10}
                                aria-describedby="ask-body-hint"
                                value={content}
                                onChange={(e) => { setContent(e.target.value); if (error) setError(''); }}
                                rows={8}
                                className="block w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary font-mono"
                                placeholder="Provide context, share code snippets..."
                            />
                        ) : (
                            <div className="min-h-[200px] rounded-lg border border-border bg-background p-4 prose-devbot">
                                {content.trim() ? (
                                    <MarkdownRenderer content={content} />
                                ) : (
                                    <p className="text-sm text-muted-foreground italic">Nothing to preview yet. Switch to Write to add content.</p>
                                )}
                            </div>
                        )}

                        <MarkdownTip />
                    </div>

                    <TagInput
                        tags={tags}
                        onChange={(next) => { setTags(next); if (error) setError(''); }}
                    />
                </div>

                <div className="flex flex-col-reverse sm:flex-row justify-end gap-3">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="inline-flex items-center justify-center rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                <span>Publishing...</span>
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
