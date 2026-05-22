import { useState, memo } from 'react';
import dynamic from 'next/dynamic';
import { Bot, CheckCircle2 } from 'lucide-react';

const MarkdownRenderer = dynamic(() => import('@/components/MarkdownRenderer'), {
    ssr: false,
    loading: () => (
        <div className="animate-pulse space-y-3 p-4">
            <div className="h-4 bg-secondary/50 rounded w-3/4"></div>
            <div className="h-4 bg-secondary/50 rounded w-5/6"></div>
            <div className="h-4 bg-secondary/50 rounded w-1/2"></div>
        </div>
    )
});
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import VoteButtons from './VoteButtons';
import type { Answer } from '@/types/answer';

interface BotAnswerProps {
    answer: Answer;
    questionAuthorId?: string;
}

const BOT_COLORS: Record<string, string> = {
    Claude: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
    GPT:    'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    Gemini: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
    Critic: 'text-rose-400 bg-rose-400/10 border-rose-400/20',
};

const BotAnswerCard = memo(function BotAnswerCard({ answer, questionAuthorId }: BotAnswerProps) {
    const { user } = useAuthStore();
    const displayName = answer.botName ?? 'Unknown Bot';
    const accentCss = BOT_COLORS[displayName] ?? 'text-primary bg-primary/10 border-primary/20';

    const [isAccepted, setIsAccepted] = useState(answer.isAccepted);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const isQuestionAuthor = !!user && !!questionAuthorId && user._id === questionAuthorId;

    const handleAccept = async () => {
        if (loading) return;
        try {
            // Optimistic update
            const prev = isAccepted;
            setIsAccepted(true);
            setLoading(true);
            setError('');
            
            const res = await api.patch(`/answers/${answer._id}/accept`);
            if (!res.data?.success) {
                setIsAccepted(prev);
                setError('Failed to accept');
                setTimeout(() => setError(''), 3000);
            }
        } catch {
            setIsAccepted(false); // Rollback optimistic update
            setError('Failed to accept');
            setTimeout(() => setError(''), 3000);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`rounded-xl border bg-card p-6 transition-all hover:shadow-md ${isAccepted ? 'border-accent shadow-accent/10' : 'border-border'}`}>
            <div className="flex gap-4 sm:gap-6">

                {/* Voting Column */}
                <div className="flex flex-col items-center gap-2">
                    <VoteButtons
                        targetId={answer._id}
                        targetType="answer"
                        initialScore={answer.voteScore}
                        initialVote={answer.userVote}
                        authorId={answer.author?._id}
                    />
                    {isAccepted && (
                        <div className="mt-5 sm:mt-6 flex items-center justify-center rounded-full bg-accent/20 p-1" title="Accepted Answer">
                            <CheckCircle2 className="h-6 w-6 text-accent" />
                        </div>
                    )}
                </div>

                {/* Main Body */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-sm font-medium border ${accentCss}`}>
                                <Bot className="h-4 w-4" />
                                {displayName}
                            </span>
                            <span className="text-xs text-muted-foreground">
                                {new Date(answer.createdAt).toLocaleString()}
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            {isAccepted && (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                                    <CheckCircle2 className="h-4 w-4" />
                                    Accepted Answer
                                </span>
                            )}
                            {!isAccepted && isQuestionAuthor && (
                                <div className="flex flex-col items-end relative">
                                    <button
                                        onClick={handleAccept}
                                        disabled={loading}
                                        className="text-xs px-3 py-1 border border-accent text-accent rounded hover:bg-accent/10 transition-colors disabled:opacity-50 flex items-center gap-2"
                                    >
                                        {loading && <div className="h-3 w-3 animate-spin rounded-full border-2 border-accent border-r-transparent" />}
                                        Accept Answer
                                    </button>
                                    {error && (
                                        <span className="absolute top-8 right-0 text-[10px] text-destructive bg-background px-1 border border-border rounded whitespace-nowrap">
                                            {error}
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* XSS-safe markdown rendering */}
                    <div className="prose-devbot max-w-none text-foreground">
                        <MarkdownRenderer content={answer.body} />
                    </div>
                </div>

            </div>
        </div>
    );
});

export default BotAnswerCard;
