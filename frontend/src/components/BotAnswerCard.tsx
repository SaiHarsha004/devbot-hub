'use client';

import { useState, useEffect, memo } from 'react';
import dynamic from 'next/dynamic';
import { Bot, CheckCircle2, Edit3, Trash2, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import VoteButtons from './VoteButtons';
import ConfirmDialog from './ConfirmDialog';
import type { Answer } from '@/types/answer';

const MarkdownRenderer = dynamic(() => import('@/components/MarkdownRenderer'), {
    ssr: false,
    loading: () => (
        <div className="animate-pulse space-y-3 py-2">
            <div className="h-4 bg-secondary/70 rounded w-3/4" />
            <div className="h-4 bg-secondary/70 rounded w-5/6" />
            <div className="h-4 bg-secondary/70 rounded w-1/2" />
        </div>
    ),
});

interface BotAnswerProps {
    answer: Answer;
    questionAuthorId?: string;
    onAcceptedChange?: (answerId: string, isAccepted: boolean) => void;
    onUpdated?: (updated: Answer) => void;
    onDeleted?: (answerId: string) => void;
}

const BOT_COLORS: Record<string, string> = {
    Claude: 'text-purple-700 dark:text-purple-300 bg-purple-500/12 border-purple-500/30',
    GPT: 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/12 border-emerald-500/30',
    Gemini: 'text-cyan-700 dark:text-cyan-300 bg-cyan-500/12 border-cyan-500/30',
    Critic: 'text-rose-700 dark:text-rose-300 bg-rose-500/12 border-rose-500/30',
};

const BotAnswerCard = memo(function BotAnswerCard({
    answer,
    questionAuthorId,
    onAcceptedChange,
    onUpdated,
    onDeleted,
}: BotAnswerProps) {
    const { user } = useAuthStore();
    const isBot = answer.type === 'bot';
    const displayName = isBot
        ? (answer.botName ?? 'Unknown Bot')
        : (answer.author?.username ?? 'Community Developer');
    const accentCss = isBot
        ? (BOT_COLORS[displayName] ?? 'text-primary bg-primary/10 border-primary/25')
        : 'text-foreground bg-secondary border-border';

    const [isAccepted, setIsAccepted] = useState(answer.isAccepted);
    const [loading, setLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editBody, setEditBody] = useState(answer.body);
    const [savingEdit, setSavingEdit] = useState(false);
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        setIsAccepted(answer.isAccepted);
    }, [answer.isAccepted]);

    useEffect(() => {
        setEditBody(answer.body);
    }, [answer.body]);

    const currentUserId = user?._id || user?.id;
    const isQuestionAuthor = !!currentUserId && !!questionAuthorId && currentUserId === questionAuthorId;
    const answerAuthorId = answer.author?._id || answer.author?.id;
    const isAnswerAuthor = !isBot && !!currentUserId && !!answerAuthorId && currentUserId === answerAuthorId;

    const handleAccept = async () => {
        if (loading) return;
        const prev = isAccepted;
        const next = !prev;
        setIsAccepted(next);
        setLoading(true);

        try {
            const res = await api.patch(`/answers/${answer._id}/accept`);
            if (res.data?.success) {
                const confirmed = Boolean(res.data?.data?.isAccepted ?? next);
                setIsAccepted(confirmed);
                onAcceptedChange?.(answer._id, confirmed);
                toast.success(confirmed ? 'Answer marked as accepted' : 'Accepted status removed');
            } else {
                setIsAccepted(prev);
                toast.error('Failed to update accepted status');
            }
        } catch {
            setIsAccepted(prev);
            toast.error('Failed to update accepted status');
        } finally {
            setLoading(false);
        }
    };

    const handleSaveEdit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (editBody.trim().length < 10) {
            toast.error('Answer must be at least 10 characters.');
            return;
        }
        setSavingEdit(true);
        try {
            const res = await api.patch(`/answers/${answer._id}`, { body: editBody.trim() });
            if (res.data?.success && res.data.data) {
                onUpdated?.(res.data.data);
                setIsEditing(false);
                toast.success('Answer updated');
            }
        } catch {
            toast.error('Could not update answer');
        } finally {
            setSavingEdit(false);
        }
    };

    const handleConfirmDelete = async () => {
        setDeleting(true);
        try {
            const res = await api.delete(`/answers/${answer._id}`);
            if (res.data?.success) {
                setConfirmDeleteOpen(false);
                onDeleted?.(answer._id);
                toast.success('Answer deleted');
            }
        } catch {
            toast.error('Could not delete answer');
        } finally {
            setDeleting(false);
        }
    };

    return (
        <article
            className={`rounded-xl border bg-card p-4 sm:p-6 transition-all overflow-hidden ${
                isAccepted
                    ? 'border-emerald-500/60 ring-1 ring-emerald-500/20 shadow-sm'
                    : 'border-border hover:border-border/80'
            }`}
        >
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">

                {/* Voting Column */}
                <div className="flex flex-row sm:flex-col items-center justify-between sm:justify-start gap-2 shrink-0 sm:w-14 border-b sm:border-b-0 sm:border-r border-border/60 pb-3 sm:pb-0 sm:pr-4 order-2 sm:order-1">
                    <VoteButtons
                        targetId={answer._id}
                        targetType="answer"
                        initialScore={answer.voteScore}
                        initialVote={answer.userVote}
                        authorId={isBot ? undefined : answerAuthorId}
                        className="flex flex-row sm:flex-col items-center gap-2"
                    />
                    {isAccepted && (
                        <div
                            className="sm:mt-3 flex items-center justify-center rounded-full bg-emerald-500/15 p-1.5 border border-emerald-500/30"
                            title="Accepted Answer"
                        >
                            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        </div>
                    )}
                </div>

                {/* Main Body */}
                <div className="flex-1 min-w-0 order-1 sm:order-2">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs sm:text-sm font-semibold border ${accentCss}`}>
                                {isBot ? (
                                    <Bot className="h-4 w-4" aria-hidden="true" />
                                ) : (
                                    <UserIcon className="h-4 w-4" aria-hidden="true" />
                                )}
                                <span>{displayName}</span>
                            </span>
                            {!isBot && typeof answer.author?.reputation === 'number' && (
                                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                                    {answer.author.reputation} rep
                                </span>
                            )}
                            <span className="text-xs text-muted-foreground">
                                {new Date(answer.createdAt).toLocaleString()}
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {isAccepted && (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Accepted Answer</span>
                                </span>
                            )}

                            {isQuestionAuthor && (
                                <button
                                    type="button"
                                    onClick={handleAccept}
                                    disabled={loading}
                                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                                        isAccepted
                                            ? 'border-border bg-secondary text-secondary-foreground hover:bg-secondary/80'
                                            : 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20'
                                    }`}
                                >
                                    {loading && (
                                        <span className="h-3 w-3 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden="true" />
                                    )}
                                    <span>{isAccepted ? 'Unaccept' : 'Accept Answer'}</span>
                                </button>
                            )}

                            {isAnswerAuthor && !isEditing && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => setIsEditing(true)}
                                        aria-label="Edit answer"
                                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
                                    >
                                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>Edit</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setConfirmDeleteOpen(true)}
                                        aria-label="Delete answer"
                                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>Delete</span>
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {isEditing ? (
                        <form onSubmit={handleSaveEdit} className="space-y-3">
                            <textarea
                                value={editBody}
                                onChange={(e) => setEditBody(e.target.value)}
                                rows={6}
                                required
                                minLength={10}
                                className="block w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground font-mono focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                            />
                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => { setIsEditing(false); setEditBody(answer.body); }}
                                    className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingEdit}
                                    className="rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                                >
                                    {savingEdit ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="prose-devbot max-w-none text-foreground min-w-0">
                            <MarkdownRenderer content={answer.body} />
                        </div>
                    )}
                </div>
            </div>

            <ConfirmDialog
                open={confirmDeleteOpen}
                title="Delete this answer?"
                description="This action cannot be undone. The answer and its votes will be permanently removed."
                confirmLabel="Delete Answer"
                loading={deleting}
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirmDeleteOpen(false)}
            />
        </article>
    );
});

export default BotAnswerCard;
