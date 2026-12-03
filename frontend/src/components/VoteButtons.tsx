'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';

export interface VoteButtonsProps {
    targetId: string;
    targetType: 'question' | 'answer';
    initialScore: number;
    initialVote?: 1 | -1 | 0;
    authorId?: string;
    className?: string;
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

export default function VoteButtons({
    targetId,
    targetType,
    initialScore,
    initialVote = 0,
    authorId,
    className = 'flex flex-col items-center gap-2'
}: VoteButtonsProps) {
    const { user } = useAuthStore();
    const [voteScore, setVoteScore] = useState(initialScore);
    const [currentVote, setCurrentVote] = useState<1 | -1 | 0>(initialVote);
    const [voting, setVoting] = useState(false);

    useEffect(() => {
        setVoteScore(initialScore);
    }, [initialScore]);

    useEffect(() => {
        setCurrentVote(initialVote);
    }, [initialVote]);

    const currentUserId = user?._id || user?.id;
    const isOwnPost = !!currentUserId && !!authorId && authorId === currentUserId;

    const handleVote = useCallback(
        async (value: 1 | -1) => {
            if (!user) {
                toast.info('Login required', { description: 'Please log in to vote on posts.' });
                return;
            }
            if (isOwnPost || voting) return;

            const prev = { voteScore, currentVote };
            const nextVote: 1 | -1 | 0 = currentVote === value ? 0 : value;
            setVoting(true);

            // Optimistic update
            if (nextVote === 0) {
                setVoteScore((s) => s - value);
            } else {
                const delta = currentVote === 0 ? value : value * 2;
                setVoteScore((s) => s + delta);
            }
            setCurrentVote(nextVote);

            try {
                const res = await api.post('/votes', { targetId, targetType, value: nextVote });
                if (res.data?.success) {
                    setVoteScore(res.data.data.voteScore);
                    if (res.data.data.userVote !== undefined) {
                        setCurrentVote(res.data.data.userVote);
                    }
                }
            } catch (err: unknown) {
                setVoteScore(prev.voteScore);
                setCurrentVote(prev.currentVote);
                const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
                toast.error('Vote failed', { description: msg || 'Could not register your vote.' });
            } finally {
                setVoting(false);
            }
        },
        [user, isOwnPost, voting, voteScore, currentVote, targetId, targetType]
    );

    const debouncedVote = useDebounce(handleVote, 200);
    const voteDisabled = isOwnPost || voting;

    return (
        <div className={`${className} relative`}>
            <button
                type="button"
                aria-label="Upvote"
                aria-pressed={currentVote === 1}
                disabled={voteDisabled}
                title={isOwnPost ? 'You cannot vote on your own post' : !user ? 'Log in to upvote' : 'Upvote'}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); debouncedVote(1); }}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                    currentVote === 1
                        ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                        : 'text-muted-foreground hover:bg-orange-500/10 hover:text-orange-600 dark:hover:text-orange-400'
                }`}
            >
                <ThumbsUp className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="text-base font-bold text-foreground tabular-nums leading-none">{voteScore}</span>
            <button
                type="button"
                aria-label="Downvote"
                aria-pressed={currentVote === -1}
                disabled={voteDisabled}
                title={isOwnPost ? 'You cannot vote on your own post' : !user ? 'Log in to downvote' : 'Downvote'}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); debouncedVote(-1); }}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                    currentVote === -1
                        ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                        : 'text-muted-foreground hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-400'
                }`}
            >
                <ThumbsDown className="h-4 w-4" aria-hidden="true" />
            </button>
        </div>
    );
}
