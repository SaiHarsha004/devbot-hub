import { useState, useEffect, useRef } from 'react';
import { getAnswers } from '@/lib/api';
import type { Answer } from '@/types/answer';

export function useAnswers(questionId: string, expectedCount = 3) {
    const [answers, setAnswers] = useState<Answer[]>([]);
    const [isPolling, setIsPolling] = useState(true);

    // Ref-based polling control avoids dependency-array re-runs
    const pollingRef = useRef(true);
    // Track consecutive polls with no new answers for backoff
    const stalePollsRef = useRef(0);
    const prevCountRef = useRef(0);

    useEffect(() => {
        if (!questionId) return;

        pollingRef.current = true;
        stalePollsRef.current = 0;
        prevCountRef.current = 0;

        const fetchAnswers = async () => {
            if (!pollingRef.current) return;

            try {
                const res = await getAnswers(questionId);
                // Check again in case component unmounted during fetch
                if (!pollingRef.current || !res.success) return;

                const incoming: Answer[] = res.data;
                setAnswers(incoming);

                const hasAccepted = incoming.some((a) => a.isAccepted);
                if (hasAccepted || incoming.length >= expectedCount) {
                    pollingRef.current = false;
                    setIsPolling(false);
                    return;
                }

                // If no new answers, increment stale counter for backoff
                if (incoming.length === prevCountRef.current) {
                    stalePollsRef.current += 1;
                } else {
                    stalePollsRef.current = 0; // reset on any new answer
                }
                prevCountRef.current = incoming.length;

            } catch (err) {
                console.error('Error polling answers:', err);
                stalePollsRef.current += 1; // backoff on error too
            }
        };

        // Initial fetch
        fetchAnswers();

        const scheduleNext = () => {
            if (!pollingRef.current) return;
            
            // Circuit breaker: Kill polling after too many stale attempts (e.g., 20)
            if (stalePollsRef.current >= 20) {
                console.warn('Backend polling reached max iterations. Halting.');
                pollingRef.current = false;
                setIsPolling(false);
                return;
            }

            // Exponential backoff: starts at 3s, grows by 1.5x up to max 30s
            const delay = Math.min(3000 * Math.pow(1.5, stalePollsRef.current), 30000);
            
            timeoutRef.current = window.setTimeout(async () => {
                await fetchAnswers();
                scheduleNext();
            }, delay);
        };

        const timeoutRef: { current: number | undefined } = { current: undefined };
        scheduleNext();

        return () => {
            pollingRef.current = false;
            if (timeoutRef.current !== undefined) {
                window.clearTimeout(timeoutRef.current);
            }
        };
    }, [questionId, expectedCount]);

    return { answers, isPolling };
}
