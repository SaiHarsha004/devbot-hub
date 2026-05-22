'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getQuestionById, vote } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useAnswers } from '@/hooks/useAnswers';
import BotTypingIndicator from '@/components/BotTypingIndicator';
import BotAnswerCard from '@/components/BotAnswerCard';
import dynamic from 'next/dynamic';
import { ThumbsUp, ThumbsDown, UserCircle } from 'lucide-react';

const MarkdownRenderer = dynamic(() => import('@/components/MarkdownRenderer'), {
    ssr: false,
    loading: () => (
        <div className="animate-pulse space-y-4 py-4">
            <div className="h-4 resize-none bg-secondary/50 rounded w-5/6"></div>
            <div className="h-4 resize-none bg-secondary/50 rounded w-full"></div>
            <div className="h-4 resize-none bg-secondary/50 rounded w-3/4"></div>
            <div className="h-24 resize-none bg-secondary/50 rounded w-full mt-6"></div>
        </div>
    )
});

interface QuestionAuthor {
    _id: string;
    username: string;
    avatar?: string;
}

interface Question {
    _id: string;
    title: string;
    content: string;
    tags: string[];
    voteScore: number;
    answerCount: number;
    status: string;
    author: QuestionAuthor;
    createdAt: string;
}

/** Debounce a callback by `ms` milliseconds. */
function useDebounce<T extends (...args: Parameters<T>) => void>(fn: T, ms: number): T {
    const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    return useCallback(
        (...args: Parameters<T>) => {
            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => fn(...args), ms);
        },
        [fn, ms]
    ) as T;
}

export default function QuestionDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuthStore();
    const id = params.id as string;

    const [question, setQuestion] = useState<Question | null>(null);
    const [loading, setLoading] = useState(true);

    // Question vote state
    const [qVoteScore, setQVoteScore] = useState(0);
    const [qCurrentVote, setQCurrentVote] = useState<1 | -1 | 0>(0);
    const [qVoting, setQVoting] = useState(false);

    const { answers, isPolling } = useAnswers(id);

    useEffect(() => {
        if (!id) return;

        getQuestionById(id)
            .then((res: { success: boolean; data: Question }) => {
                if (res.success) {
                    setQuestion(res.data);
                    setQVoteScore(res.data.voteScore);
                }
            })
            .catch((err: unknown) => {
                console.error('Failed to fetch question:', err);
                router.push('/');
            })
            .finally(() => setLoading(false));

    }, [id, router]);

    const isOwnQuestion = !!user && !!question && question.author._id === user._id;
    const qVoteDisabled = !user || isOwnQuestion || qVoting;

    const handleQuestionVote = useCallback(
        async (value: 1 | -1) => {
            if (!question || qVoteDisabled) return;

            const prev = { qVoteScore, qCurrentVote };
            setQVoting(true);

            // Optimistic update
            if (qCurrentVote === value) {
                setQVoteScore((s) => s - value);
                setQCurrentVote(0);
            } else {
                const delta = qCurrentVote === 0 ? value : value * 2;
                setQVoteScore((s) => s + delta);
                setQCurrentVote(value);
            }

            try {
                const res = await vote(question._id, 'question', value);
                if (res.success) {
                    setQVoteScore(res.data.voteScore);
                }
            } catch {
                // Roll back on failure
                setQVoteScore(prev.qVoteScore);
                setQCurrentVote(prev.qCurrentVote);
            } finally {
                setQVoting(false);
            }
        },
        [question, qVoteDisabled, qVoteScore, qCurrentVote]
    );

    const debouncedQuestionVote = useDebounce(handleQuestionVote, 200);

    if (loading) {
        return (
            <div className="container mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-pulse">
                <div className="rounded-xl border border-border bg-card p-4 sm:p-6 shadow-sm overflow-hidden flex flex-col sm:flex-row gap-6">
                    <div className="flex flex-row sm:flex-col items-center gap-4 sm:gap-2 sm:w-16 shrink-0 border-b sm:border-b-0 sm:border-r border-border pb-4 sm:pb-0 sm:pr-4 order-2 sm:order-1 justify-between sm:justify-start">
                        <div className="h-6 w-6 rounded bg-secondary/50"></div>
                        <div className="h-6 w-4 rounded bg-secondary/50"></div>
                        <div className="h-6 w-6 rounded bg-secondary/50"></div>
                    </div>
                    <div className="flex-1 min-w-0 order-1 sm:order-2 space-y-4 pt-1">
                        <div className="h-8 w-3/4 rounded bg-secondary/50 mb-4"></div>
                        <div className="space-y-2">
                            <div className="h-4 w-full rounded bg-secondary/40"></div>
                            <div className="h-4 w-full rounded bg-secondary/40"></div>
                            <div className="h-4 w-5/6 rounded bg-secondary/40"></div>
                            <div className="h-4 w-4/6 rounded bg-secondary/40"></div>
                        </div>
                        <div className="pt-6 flex gap-2">
                            <div className="h-6 w-16 rounded bg-secondary/50"></div>
                            <div className="h-6 w-16 rounded bg-secondary/50"></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!question) return null;

    return (
        <div className="container mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">

            {/* Question Card */}
            <div className="rounded-xl border border-border bg-card p-4 sm:p-6 shadow-sm overflow-hidden break-words">
                <div className="flex flex-col sm:flex-row gap-6">

                    {/* Voting Column */}
                    <div className="relative z-10 flex flex-row sm:flex-col items-center gap-4 sm:gap-2 sm:w-16 shrink-0 border-b sm:border-b-0 sm:border-r border-border pb-4 sm:pb-0 sm:pr-4 order-2 sm:order-1 justify-between sm:justify-start">
                        <div className="flex flex-row sm:flex-col items-center gap-2">
                            <button
                                type="button"
                                aria-label="Upvote question"
                                disabled={qVoteDisabled}
                                onClick={() => debouncedQuestionVote(1)}
                                className={`transition-colors focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed ${
                                    qCurrentVote === 1 ? 'text-primary' : 'text-muted-foreground hover:text-primary'
                                }`}
                            >
                                <ThumbsUp className="h-6 w-6" />
                            </button>
                            <span className="text-xl font-bold text-foreground leading-none tabular-nums">{qVoteScore}</span>
                            <button
                                type="button"
                                aria-label="Downvote question"
                                disabled={qVoteDisabled}
                                onClick={() => debouncedQuestionVote(-1)}
                                className={`transition-colors focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed ${
                                    qCurrentVote === -1 ? 'text-destructive' : 'text-muted-foreground hover:text-destructive'
                                }`}
                            >
                                <ThumbsDown className="h-6 w-6" />
                            </button>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 order-1 sm:order-2">
                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mb-4 break-words">
                            {question.title}
                        </h1>

                        <div className="prose-devbot max-w-none w-full overflow-x-auto text-foreground mb-6">
                            <MarkdownRenderer content={question.content} />
                        </div>


                        <div className="flex flex-wrap items-center justify-between gap-y-4 pt-4 border-t border-border/50">
                            <div className="flex flex-wrap gap-2">
                                {question.tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="inline-flex items-center rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground ring-1 ring-inset ring-secondary-foreground/10"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>

                            <div className="flex items-center gap-2 rounded-lg bg-secondary/30 px-3 py-1.5 border border-border max-w-full overflow-hidden">
                                {question.author?.avatar ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={question.author.avatar} alt={`${question.author.username} avatar`} className="h-6 w-6 shrink-0 rounded-full object-cover border border-border" />
                                ) : (
                                    <UserCircle className="h-6 w-6 shrink-0 text-muted-foreground" />
                                )}
                                <div className="flex flex-col min-w-0">
                                    <span className="text-xs text-muted-foreground leading-tight">Asked by</span>
                                    <span className="text-sm font-medium text-foreground leading-tight truncate">{question.author?.username ?? 'Unknown'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Answers Section */}
            <div className="space-y-6 pt-4">
                <div className="flex items-center justify-between border-b border-border pb-2">
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                        {answers.length} {answers.length === 1 ? 'Answer' : 'Answers'}
                    </h2>
                </div>

                {isPolling && <BotTypingIndicator />}

                <div className="space-y-6">
                    {answers.map((answer) => (
                        <div key={answer._id} className="overflow-x-auto pb-1">
                            <BotAnswerCard answer={answer} questionAuthorId={question.author._id} />
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
}
