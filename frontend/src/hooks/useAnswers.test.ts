import { renderHook, act } from '@testing-library/react';
import { useAnswers } from './useAnswers';
import * as api from '@/lib/api';

// Mock the API module
jest.mock('@/lib/api');
const mockedGetAnswers = jest.mocked(api.getAnswers);

const makeAnswer = (id: string, isAccepted = false) => ({
    _id: id,
    body: `Answer body ${id}`,
    botName: 'Claude',
    voteScore: 0,
    isAccepted,
    type: 'bot' as const,
    createdAt: new Date().toISOString(),
});

beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
});

afterEach(() => {
    jest.useRealTimers();
});

describe('useAnswers hook', () => {
    test('initial state: empty answers array, isPolling true', () => {
        mockedGetAnswers.mockResolvedValue({ success: true, data: [] });
        const { result } = renderHook(() => useAnswers('q1'));

        expect(result.current.answers).toEqual([]);
        expect(result.current.isPolling).toBe(true);
    });

    test('fetches and sets answers on first poll', async () => {
        const answers = [makeAnswer('a1')];
        mockedGetAnswers.mockResolvedValue({ success: true, data: answers });

        const { result } = renderHook(() => useAnswers('q1'));

        // Let the initial async fetch resolve
        await act(async () => {
            await Promise.resolve();
        });

        expect(result.current.answers).toHaveLength(1);
        expect(result.current.answers[0]._id).toBe('a1');
    });

    test('polling stops when answers.length >= expectedCount', async () => {
        const answers = [makeAnswer('a1'), makeAnswer('a2'), makeAnswer('a3')];
        mockedGetAnswers.mockResolvedValue({ success: true, data: answers });

        const { result } = renderHook(() => useAnswers('q1', 3));

        await act(async () => {
            await Promise.resolve();
        });

        expect(result.current.isPolling).toBe(false);
        expect(result.current.answers).toHaveLength(3);
    });

    test('polling stops when an accepted answer is found', async () => {
        const answers = [makeAnswer('a1', true)]; // isAccepted = true
        mockedGetAnswers.mockResolvedValue({ success: true, data: answers });

        const { result } = renderHook(() => useAnswers('q1', 3));

        await act(async () => {
            await Promise.resolve();
        });

        expect(result.current.isPolling).toBe(false);
    });

    test('interval is cleared on unmount — no further API calls after cleanup', async () => {
        mockedGetAnswers.mockResolvedValue({ success: true, data: [] });

        const { unmount } = renderHook(() => useAnswers('q1'));

        await act(async () => {
            await Promise.resolve();
        });

        const callsBefore = mockedGetAnswers.mock.calls.length;
        unmount();

        // Advance time — should NOT trigger more calls
        await act(async () => {
            jest.advanceTimersByTime(30_000);
            await Promise.resolve();
        });

        expect(mockedGetAnswers.mock.calls.length).toBe(callsBefore);
    });

    test('exponential backoff activates after 5 consecutive polls with no new answers', async () => {
        // Always returns 0 answers → stale
        mockedGetAnswers.mockResolvedValue({ success: true, data: [] });

        renderHook(() => useAnswers('q1', 3));

        // Initial call
        await act(async () => { await Promise.resolve(); });

        // Trigger 5 more polls at 3s intervals
        for (let i = 0; i < 5; i++) {
            await act(async () => {
                jest.advanceTimersByTime(3_000);
                await Promise.resolve();
            });
        }

        const callsAt5 = mockedGetAnswers.mock.calls.length; // should be 6 (1 initial + 5)

        // After 5 stale polls, next interval should be 10s not 3s
        await act(async () => {
            jest.advanceTimersByTime(3_000); // 3s should NOT trigger a 7th poll (backoff is 10s)
            await Promise.resolve();
        });

        // 3s advance after backoff kicks in should NOT add a new call
        expect(mockedGetAnswers.mock.calls.length).toBe(callsAt5);

        // But 10s advance SHOULD trigger one
        await act(async () => {
            jest.advanceTimersByTime(7_000); // total 10s since last poll
            await Promise.resolve();
        });
        expect(mockedGetAnswers.mock.calls.length).toBe(callsAt5 + 1);
    });

    test('backoff resets when a new answer is received', async () => {
        // First 5 calls: empty (trigger backoff)
        let callCount = 0;
        mockedGetAnswers.mockImplementation(async () => {
            callCount++;
            if (callCount <= 5) return { success: true, data: [] };
            return { success: true, data: [makeAnswer('new')] };
        });

        renderHook(() => useAnswers('q1', 3));

        await act(async () => { await Promise.resolve(); });

        // Step through the polls one by one to allow the async timeout chain to schedule
        // Delay sequence: 3000, 6750, 10125, 15188, 22782
        const delays = [3000, 6750, 10125, 15188, 22782];
        for (const delay of delays) {
            await act(async () => {
                jest.advanceTimersByTime(delay);
                await Promise.resolve();
            });
        }

        // Ensure we received the new answer and callCount has reached at least 6
        expect(callCount).toBeGreaterThanOrEqual(6);

        const callsAfterReset = mockedGetAnswers.mock.calls.length;

        // Since the new answer reset the backoff, the next poll is scheduled at 3s.
        // Advancing by 3s should trigger exactly 1 new poll.
        await act(async () => {
            jest.advanceTimersByTime(3_000);
            await Promise.resolve();
        });
        expect(mockedGetAnswers.mock.calls.length).toBe(callsAfterReset + 1);
    });
});
