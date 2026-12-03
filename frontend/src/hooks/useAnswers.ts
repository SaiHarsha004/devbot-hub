import { useState, useEffect, useRef, useCallback } from 'react';
import { getAnswers } from '@/lib/api';
import type { Answer } from '@/types/answer';

export function useAnswers(questionId: string, expectedCount = 3) {
    const [answers, setAnswers] = useState<Answer[]>([]);
    const [isPolling, setIsPolling] = useState(true);

    const pollingRef = useRef(true);
    const stalePollsRef = useRef(0);
    const prevCountRef = useRef(0);

    const refreshAnswers = useCallback(async () => {
        if (!questionId) return;
        try {
            const res = await getAnswers(questionId);
            if (res.success) {
                setAnswers(res.data);
            }
        } catch (err) {
            console.error('Error refreshing answers:', err);
        }
    }, [questionId]);

    useEffect(() => {
        if (!questionId) return;

        pollingRef.current = true;
        stalePollsRef.current = 0;
        prevCountRef.current = 0;
        setIsPolling(true);

        const timeoutRef: { current: number | undefined } = { current: undefined };

        const fetchAnswers = async () => {
            if (!pollingRef.current) return;

            try {
                const res = await getAnswers(questionId);
                if (!pollingRef.current || !res.success) return;

                const incoming: Answer[] = res.data;
                setAnswers(incoming);

                const hasAccepted = incoming.some((a) => a.isAccepted);
                if (hasAccepted || incoming.length >= expectedCount) {
                    pollingRef.current = false;
                    setIsPolling(false);
                    return;
                }

                if (incoming.length === prevCountRef.current) {
                    stalePollsRef.current += 1;
                } else {
                    stalePollsRef.current = 0;
                }
                prevCountRef.current = incoming.length;
            } catch (err) {
                console.error('Error polling answers:', err);
                stalePollsRef.current += 1;
            }
        };

        const scheduleNext = () => {
            if (!pollingRef.current) return;

            if (stalePollsRef.current >= 20) {
                console.warn('Backend polling reached max iterations. Halting.');
                pollingRef.current = false;
                setIsPolling(false);
                return;
            }

            const delay = Math.min(3000 * Math.pow(1.5, stalePollsRef.current), 30000);

            timeoutRef.current = window.setTimeout(async () => {
                await fetchAnswers();
                scheduleNext();
            }, delay);
        };

        fetchAnswers();
        scheduleNext();

        return () => {
            pollingRef.current = false;
            if (timeoutRef.current !== undefined) {
                window.clearTimeout(timeoutRef.current);
            }
        };
    }, [questionId, expectedCount]);

    return { answers, setAnswers, refreshAnswers, isPolling };
}
