'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
    getQuestionById,
    updateQuestion,
    deleteQuestion,
    createAnswer,
} from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useAnswers } from '@/hooks/useAnswers';
import BotTypingIndicator from '@/components/BotTypingIndicator';
import BotAnswerCard from '@/components/BotAnswerCard';
import VoteButtons from '@/components/VoteButtons';
import TagBadge from '@/components/TagBadge';
import TagInput from '@/components/TagInput';
import ConfirmDialog from '@/components/ConfirmDialog';
import {
    ArrowLeft,
    CheckCircle2,
    Clock,
    Edit3,
    Eye,
    HelpCircle,
    Loader2,
    MessageSquarePlus,
    Trash2,
    UserCircle,
} from 'lucide-react';
import { toast } from 'sonner';

const MarkdownRenderer = dynamic(() => import('@/components/MarkdownRenderer'), {
    ssr: false,
    loading: () => (
        <div className="animate-pulse space-y-3 py-2">
            <div className="h-4 bg-secondary/70 rounded w-5/6" />
            <div className="h-4 bg-secondary/70 rounded w-full" />
            <div className="h-4 bg-secondary/70 rounded w-3/4" />
        </div>
    ),
});

interface QuestionAuthor {
    _id: string;
    id?: string;
    username: string;
    avatar?: string;
    reputation?: number;
}

interface Question {
    _id: string;
    title: string;
    content: string;
    tags: string[];
    voteScore: number;
    userVote?: 1 | -1 | 0;
    answerCount: number;
    views?: number;
    status: string;
    author: QuestionAuthor;
    createdAt: string;
}

export default function QuestionDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuthStore();
    const id = params.id as string;

    const [question, setQuestion] = useState<Question | null>(null);
    const [loading, setLoading] = useState(true);
    const [notFoundError, setNotFoundError] = useState(false);

    // Edit question state
    const [isEditingQuestion, setIsEditingQuestion] = useState(false);
    const [editTitle, setEditTitle] = useState('');
    const [editContent, setEditContent] = useState('');
    const [editTags, setEditTags] = useState<string[]>([]);
    const [savingQuestion, setSavingQuestion] = useState(false);

    // Delete question confirm dialog
    const [confirmDeleteQuestion, setConfirmDeleteQuestion] = useState(false);
    const [deletingQuestion, setDeletingQuestion] = useState(false);

    // Human answer composer state
    const [answerBody, setAnswerBody] = useState('');
    const [answerTab, setAnswerTab] = useState<'write' | 'preview'>('write');
    const [submittingAnswer, setSubmittingAnswer] = useState(false);

    const { answers, setAnswers, isPolling } = useAnswers(id);

    useEffect(() => {
        if (!id) return;
        setLoading(true);
        setNotFoundError(false);

        getQuestionById(id)
            .then((res: { success: boolean; data: Question }) => {
                if (res.success && res.data) {
                    setQuestion(res.data);
                    setEditTitle(res.data.title);
                    setEditContent(res.data.content);
                    setEditTags(res.data.tags || []);
                } else {
                    setNotFoundError(true);
                }
            })
            .catch(() => {
                setNotFoundError(true);
            })
            .finally(() => setLoading(false));
    }, [id]);

    const currentUserId = user?._id || user?.id;
    const questionAuthorId = question?.author?._id || question?.author?.id;
    const isOwnQuestion = !!currentUserId && !!questionAuthorId && questionAuthorId === currentUserId;

    const handleSaveQuestion = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!question) return;
        if (editTitle.trim().length < 5 || editContent.trim().length < 10 || editTags.length === 0) {
            toast.error('Please ensure title (5+ chars), body (10+ chars), and at least 1 tag are filled.');
            return;
        }
        setSavingQuestion(true);
        try {
            const res = await updateQuestion(question._id, {
                title: editTitle.trim(),
                content: editContent,
                tags: editTags,
            });
            if (res.success && res.data) {
                setQuestion(res.data);
                setIsEditingQuestion(false);
                toast.success('Question updated');
            }
        } catch {
            toast.error('Failed to update question');
        } finally {
            setSavingQuestion(false);
        }
    };

    const handleDeleteQuestion = async () => {
        if (!question) return;
        setDeletingQuestion(true);
        try {
            const res = await deleteQuestion(question._id);
            if (res.success) {
                toast.success('Question deleted');
                router.push('/');
            }
        } catch {
            toast.error('Failed to delete question');
        } finally {
            setDeletingQuestion(false);
        }
    };

    const handleAcceptedChange = (answerId: string, isAccepted: boolean) => {
        setAnswers((prev) =>
            prev.map((a) => ({
                ...a,
                isAccepted: a._id === answerId ? isAccepted : isAccepted ? false : a.isAccepted,
            }))
        );
        setQuestion((prev) =>
            prev ? { ...prev, status: isAccepted ? 'answered' : 'open' } : prev
        );
    };

    const handlePostAnswer = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!question) return;
        if (answerBody.trim().length < 10) {
            toast.error('Answer must be at least 10 characters.');
            return;
        }
        setSubmittingAnswer(true);
        try {
            const res = await createAnswer({ question: question._id, body: answerBody.trim() });
            if (res.success && res.data) {
                setAnswers((prev) => [...prev, res.data]);
                setQuestion((prev) => prev ? { ...prev, answerCount: prev.answerCount + 1 } : prev);
                setAnswerBody('');
                setAnswerTab('write');
                toast.success('Your answer has been posted!');
            }
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
            toast.error('Failed to post answer', { description: msg || 'Please try again.' });
        } finally {
            setSubmittingAnswer(false);
        }
    };

    if (loading) {
        return (
            <div className="mx-auto max-w-4xl py-6 space-y-6 animate-pulse">
                <div className="h-5 w-32 rounded bg-secondary" />
                <div className="rounded-xl border border-border bg-card p-6 space-y-4">
                    <div className="h-8 w-3/4 rounded bg-secondary" />
                    <div className="h-4 w-full rounded bg-secondary/70" />
                    <div className="h-4 w-5/6 rounded bg-secondary/70" />
                    <div className="h-24 w-full rounded bg-secondary/50" />
                </div>
            </div>
        );
    }

    if (notFoundError || !question) {
        return (
            <div className="mx-auto max-w-2xl py-16 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                    <HelpCircle className="h-7 w-7" aria-hidden="true" />
                </div>
                <h1 className="text-2xl font-bold text-foreground">Question not found</h1>
                <p className="text-sm text-muted-foreground">
                    This question may have been removed or the link is invalid.
                </p>
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Back to all questions
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-4xl py-4 space-y-8 min-w-0">
            <div className="flex items-center justify-between gap-4">
                <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>All Questions</span>
                </Link>

                <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
                        question.status === 'answered'
                            ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                            : 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30'
                    }`}
                >
                    {question.status === 'answered' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{question.status === 'answered' ? 'Answered' : 'Open'}</span>
                </span>
            </div>

            {/* Question Card */}
            <article className="rounded-xl border border-border bg-card p-4 sm:p-6 shadow-sm overflow-hidden min-w-0">
                {isEditingQuestion ? (
                    <form onSubmit={handleSaveQuestion} className="space-y-4">
                        <div>
                            <label htmlFor="edit-q-title" className="block text-sm font-medium text-foreground mb-1">
                                Title
                            </label>
                            <input
                                id="edit-q-title"
                                type="text"
                                required
                                minLength={5}
                                maxLength={300}
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                className="block w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                            />
                        </div>
                        <div>
                            <label htmlFor="edit-q-body" className="block text-sm font-medium text-foreground mb-1">
                                Body
                            </label>
                            <textarea
                                id="edit-q-body"
                                required
                                minLength={10}
                                rows={7}
                                value={editContent}
                                onChange={(e) => setEditContent(e.target.value)}
                                className="block w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-foreground font-mono focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                            />
                        </div>
                        <TagInput tags={editTags} onChange={setEditTags} />
                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setIsEditingQuestion(false)}
                                className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={savingQuestion}
                                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                            >
                                {savingQuestion ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="flex flex-col sm:flex-row gap-5">
                        {/* Voting Column */}
                        <div className="flex flex-row sm:flex-col items-center justify-between sm:justify-start gap-2 sm:w-14 shrink-0 border-b sm:border-b-0 sm:border-r border-border/60 pb-3 sm:pb-0 sm:pr-4 order-2 sm:order-1">
                            <VoteButtons
                                targetId={question._id}
                                targetType="question"
                                initialScore={question.voteScore}
                                initialVote={question.userVote}
                                authorId={questionAuthorId}
                                className="flex flex-row sm:flex-col items-center gap-2"
                            />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0 order-1 sm:order-2">
                            <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground break-words">
                                    {question.title}
                                </h1>
                                {isOwnQuestion && (
                                    <div className="flex items-center gap-2 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => setIsEditingQuestion(true)}
                                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
                                        >
                                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                                            <span>Edit</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setConfirmDeleteQuestion(true)}
                                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                            <span>Delete</span>
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground mb-5">
                                <span className="inline-flex items-center gap-1">
                                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                    Asked {new Date(question.createdAt).toLocaleString()}
                                </span>
                                {typeof question.views === 'number' && (
                                    <span className="inline-flex items-center gap-1 tabular-nums">
                                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                        {question.views} views
                                    </span>
                                )}
                            </div>

                            <div className="prose-devbot max-w-none w-full text-foreground mb-6">
                                <MarkdownRenderer content={question.content} />
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-y-4 pt-4 border-t border-border/60">
                                <div className="flex flex-wrap gap-1.5">
                                    {question.tags.map((tag) => (
                                        <TagBadge key={tag} tag={tag} />
                                    ))}
                                </div>

                                <div className="flex items-center gap-2 rounded-lg bg-secondary/50 px-3 py-1.5 border border-border max-w-full overflow-hidden">
                                    {question.author?.avatar ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={question.author.avatar}
                                            alt={`${question.author.username} avatar`}
                                            className="h-6 w-6 shrink-0 rounded-full object-cover border border-border"
                                        />
                                    ) : (
                                        <UserCircle className="h-6 w-6 shrink-0 text-muted-foreground" aria-hidden="true" />
                                    )}
                                    <div className="flex flex-col min-w-0">
                                        <span className="text-[11px] text-muted-foreground leading-tight">Asked by</span>
                                        <span className="text-xs font-semibold text-foreground leading-tight truncate">
                                            {question.author?.username ?? 'Unknown'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </article>

            {/* Answers Section */}
            <section aria-labelledby="answers-heading" className="space-y-5 pt-2">
                <div className="flex items-center justify-between border-b border-border pb-3">
                    <h2 id="answers-heading" className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                        {answers.length} {answers.length === 1 ? 'Answer' : 'Answers'}
                    </h2>
                </div>

                {isPolling && <BotTypingIndicator />}

                <div className="space-y-5">
                    {answers.map((answer) => (
                        <BotAnswerCard
                            key={answer._id}
                            answer={answer}
                            questionAuthorId={questionAuthorId}
                            onAcceptedChange={handleAcceptedChange}
                            onUpdated={(updated) =>
                                setAnswers((prev) => prev.map((a) => (a._id === updated._id ? updated : a)))
                            }
                            onDeleted={(deletedId) => {
                                setAnswers((prev) => prev.filter((a) => a._id !== deletedId));
                                setQuestion((prev) =>
                                    prev ? { ...prev, answerCount: Math.max(0, prev.answerCount - 1) } : prev
                                );
                            }}
                        />
                    ))}
                </div>
            </section>

            {/* Post Human Answer Section */}
            <section aria-labelledby="your-answer-heading" className="rounded-xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between gap-2">
                    <h2 id="your-answer-heading" className="text-lg font-bold text-foreground flex items-center gap-2">
                        <MessageSquarePlus className="h-5 w-5 text-primary" aria-hidden="true" />
                        <span>Your Answer</span>
                    </h2>

                    {user && (
                        <div role="group" aria-label="Answer editor view" className="flex rounded-lg border border-border bg-secondary/50 p-0.5">
                            <button
                                type="button"
                                onClick={() => setAnswerTab('write')}
                                aria-pressed={answerTab === 'write'}
                                className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                                    answerTab === 'write' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                Write
                            </button>
                            <button
                                type="button"
                                onClick={() => setAnswerTab('preview')}
                                aria-pressed={answerTab === 'preview'}
                                className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                                    answerTab === 'preview' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                Preview
                            </button>
                        </div>
                    )}
                </div>

                {user ? (
                    <form onSubmit={handlePostAnswer} className="space-y-4">
                        <label htmlFor="human-answer-body" className="visually-hidden">
                            Write your answer in Markdown
                        </label>
                        {answerTab === 'write' ? (
                            <textarea
                                id="human-answer-body"
                                name="body"
                                required
                                minLength={10}
                                rows={6}
                                value={answerBody}
                                onChange={(e) => setAnswerBody(e.target.value)}
                                placeholder="Share a solution, explanation, or working code snippet (Markdown supported, min 10 characters)..."
                                className="block w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground font-mono placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                            />
                        ) : (
                            <div className="min-h-[150px] rounded-lg border border-border bg-background p-4 prose-devbot">
                                {answerBody.trim() ? (
                                    <MarkdownRenderer content={answerBody} />
                                ) : (
                                    <p className="text-sm text-muted-foreground italic">Nothing to preview yet.</p>
                                )}
                            </div>
                        )}
                        <div className="flex items-center justify-between gap-4">
                            <p className="text-xs text-muted-foreground">
                                Markdown &amp; fenced code blocks supported.
                            </p>
                            <button
                                type="submit"
                                disabled={submittingAnswer}
                                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            >
                                {submittingAnswer && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                                <span>{submittingAnswer ? 'Posting...' : 'Post Answer'}</span>
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg bg-secondary/40 border border-border p-4">
                        <p className="text-sm text-muted-foreground">
                            Sign in to contribute an answer, vote on AI solutions, and earn reputation.
                        </p>
                        <div className="flex items-center gap-2 shrink-0">
                            <Link
                                href={`/login?from=${encodeURIComponent(`/questions/${question._id}`)}`}
                                className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                            >
                                Log in
                            </Link>
                            <Link
                                href="/register"
                                className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
                            >
                                Sign up
                            </Link>
                        </div>
                    </div>
                )}
            </section>

            <ConfirmDialog
                open={confirmDeleteQuestion}
                title="Delete this question?"
                description="This action cannot be undone. This question along with all its answers and votes will be permanently deleted."
                confirmLabel="Delete Question"
                loading={deletingQuestion}
                onConfirm={handleDeleteQuestion}
                onCancel={() => setConfirmDeleteQuestion(false)}
            />
        </div>
    );
}
