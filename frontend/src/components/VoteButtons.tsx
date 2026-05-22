'use client';

import { useState, useCallback, useRef } from 'react';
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
    className?: string; // For layout flexibility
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

    const isOwnPost = !!user && !!authorId && authorId === user._id;

    const handleVote = useCallback(
        async (value: 1 | -1) => {
            if (!user) {
                toast.error('Login required', { description: 'Please log in to vote.' });
                return;
            }
            if (isOwnPost || voting) return;

            // Optimistic update
            const prev = { voteScore, currentVote };
            setVoting(true);
            

            if (currentVote === value) {
                // Toggle off
                setVoteScore((s) => s - value);
                setCurrentVote(0);
            } else {
                const delta = currentVote === 0 ? value : value * 2;
                setVoteScore((s) => s + delta);
                setCurrentVote(value);
            }

            try {
                // Value: 1 (upvote), -1 (downvote), toggling it off passes 0
                const apiValue = currentVote === value ? 0 : value;

                const res = await api.post('/votes', { targetId, targetType, value: apiValue });
                if (res.data?.success) {
                    setVoteScore(res.data.data.voteScore);
                }
            } catch {
                // Roll back on failure
                setVoteScore(prev.voteScore);
                setCurrentVote(prev.currentVote);
                toast.error('Vote failed', { description: 'Could not register your vote.' });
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
                disabled={voteDisabled}
                title={isOwnPost ? 'You cannot vote on your own post' : 'Upvote'}
                onClick={(e) => { e.preventDefault(); debouncedVote(1); }}
                className={`transition-colors focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed ${
                    currentVote === 1 ? 'text-orange-500' : 'text-muted-foreground hover:text-orange-500'
                }`}
            >
                <ThumbsUp className="h-6 w-6" />
            </button>
            <span className="text-lg font-bold text-foreground tabular-nums">{voteScore}</span>
            <button
                type="button"
                aria-label="Downvote"
                disabled={voteDisabled}
                title={isOwnPost ? 'You cannot vote on your own post' : 'Downvote'}
                onClick={(e) => { e.preventDefault(); debouncedVote(-1); }}
                className={`transition-colors focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed ${
                    currentVote === -1 ? 'text-blue-500' : 'text-muted-foreground hover:text-blue-500'
                }`}
            >
                <ThumbsDown className="h-6 w-6" />
            </button>
        </div>
    );
}
