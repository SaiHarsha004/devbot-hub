import React from 'react';
import { render, screen, act, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import userEvent from '@testing-library/user-event';
import BotAnswerCard from '../BotAnswerCard';
import { useAuthStore } from '@/store/authStore';
import type { Answer } from '@/types/answer';

// Mock zustand auth store
jest.mock('@/store/authStore');
const mockedUseAuthStore = jest.mocked(useAuthStore);

// Mock vote API
jest.mock('@/lib/api', () => {
    return {
        __esModule: true,
        default: {
            post: jest.fn().mockResolvedValue({ data: { success: true, data: { voteScore: 6 } } }),
            get: jest.fn(),
            patch: jest.fn().mockResolvedValue({ data: { success: true } }),
        },
        vote: jest.fn().mockResolvedValue({ success: true, data: { voteScore: 1 } }),
    };
});

// Mock next/dynamic to render the MarkdownRenderer synchronously in tests
jest.mock('next/dynamic', () => {
    return function MockDynamic() {
        return function MockMarkdownRenderer({ content }: { content: string }) {
            return React.createElement('div', { 'data-testid': 'markdown' }, content);
        };
    };
});

const makeAnswer = (overrides: Partial<Answer> = {}): Answer => ({
    _id: 'ans1',
    body: 'This is the answer body content.',
    botName: 'Claude',
    voteScore: 5,
    isAccepted: false,
    type: 'bot',
    createdAt: new Date().toISOString(),
    ...overrides,
});

beforeEach(() => {
    mockedUseAuthStore.mockReturnValue({
        user: { _id: 'user1', username: 'tester', email: 't@t.com', reputation: 0, role: 'user' },
        token: 'tok',
        login: jest.fn(),
        logout: jest.fn(),
        setUser: jest.fn(),
    });
});

describe('BotAnswerCard', () => {
    test('renders bot name correctly', () => {
        render(<BotAnswerCard answer={makeAnswer({ botName: 'Gemini' })} />);
        expect(screen.getByText('Gemini')).toBeInTheDocument();
    });

    test('renders "Unknown Bot" when botName is undefined', () => {
        render(<BotAnswerCard answer={makeAnswer({ botName: undefined })} />);
        expect(screen.getByText('Unknown Bot')).toBeInTheDocument();
    });

    test('renders the answer body', () => {
        render(<BotAnswerCard answer={makeAnswer()} />);
        expect(screen.getByTestId('markdown')).toHaveTextContent('This is the answer body content.');
    });

    test('renders accepted badge when isAccepted is true', () => {
        render(<BotAnswerCard answer={makeAnswer({ isAccepted: true })} />);
        expect(screen.getByText('Accepted Answer')).toBeInTheDocument();
    });

    test('does NOT render accepted badge when isAccepted is false', () => {
        render(<BotAnswerCard answer={makeAnswer({ isAccepted: false })} />);
        expect(screen.queryByText('Accepted Answer')).not.toBeInTheDocument();
    });

    test('renders voteScore in the DOM', () => {
        render(<BotAnswerCard answer={makeAnswer({ voteScore: 7 })} />);
        expect(screen.getByText('7')).toBeInTheDocument();
    });

    test('upvote and downvote buttons are present', () => {
        render(<BotAnswerCard answer={makeAnswer()} />);
        expect(screen.getByLabelText('Upvote')).toBeInTheDocument();
        expect(screen.getByLabelText('Downvote')).toBeInTheDocument();
    });

    test('vote buttons are disabled when the current user is the answer author (human answer)', () => {
        mockedUseAuthStore.mockReturnValue({
            user: { _id: 'author1', username: 'author', email: 'a@a.com', reputation: 0, role: 'user' },
            token: 'tok',
            login: jest.fn(),
            logout: jest.fn(),
            setUser: jest.fn(),
        });

        render(<BotAnswerCard answer={makeAnswer({
            type: 'human',
            author: { _id: 'author1', username: 'author' },
        })} />);

        expect(screen.getByLabelText('Upvote')).toBeDisabled();
        expect(screen.getByLabelText('Downvote')).toBeDisabled();
    });

    test('vote buttons are NOT disabled for a bot answer regardless of user', () => {
        render(<BotAnswerCard answer={makeAnswer({ type: 'bot', botName: 'Claude' })} />);

        expect(screen.getByLabelText('Upvote')).not.toBeDisabled();
        expect(screen.getByLabelText('Downvote')).not.toBeDisabled();
    });

    test('vote buttons update voteScore optimistically on click', () => {
        jest.useFakeTimers();
        render(<BotAnswerCard answer={makeAnswer({ voteScore: 5 })} />);

        fireEvent.click(screen.getByLabelText('Upvote'));

        act(() => {
            jest.advanceTimersByTime(250);
        });

        // Optimistic update happens after debounce
        expect(screen.getByText('6')).toBeInTheDocument();
        jest.useRealTimers();
    });
});
