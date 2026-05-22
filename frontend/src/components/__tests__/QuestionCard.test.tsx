import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import QuestionCard from '../QuestionCard';

// Mock next/link since we're not in a full Next.js context
jest.mock('next/link', () => {
    return function MockLink({ children, href }: { children: React.ReactNode; href: string }) {
        return React.createElement('a', { href }, children);
    };
});

// Mock next/navigation
jest.mock('next/navigation', () => ({
    useRouter: () => ({
        push: jest.fn(),
        replace: jest.fn(),
        prefetch: jest.fn(),
    }),
    useSearchParams: () => ({
        get: jest.fn().mockReturnValue(null),
        toString: jest.fn().mockReturnValue(''),
    }),
}));

const makeQuestion = (overrides = {}) => ({
    _id: 'q1',
    title: 'How does useEffect work in React?',
    content: 'I want to understand the dependency array in useEffect.',
    tags: ['react', 'hooks'],
    voteScore: 42,
    answerCount: 3,
    status: 'answered',
    author: {
        _id: 'u1',
        username: 'johndoe',
        avatar: undefined,
    },
    ...overrides,
});

describe('QuestionCard', () => {
    test('renders the question title', () => {
        render(<QuestionCard question={makeQuestion()} />);
        expect(screen.getByText('How does useEffect work in React?')).toBeInTheDocument();
    });

    test('renders all tags', () => {
        render(<QuestionCard question={makeQuestion()} />);
        expect(screen.getByText('react')).toBeInTheDocument();
        expect(screen.getByText('hooks')).toBeInTheDocument();
    });

    test('renders the correct voteScore', () => {
        render(<QuestionCard question={makeQuestion({ voteScore: 42 })} />);
        expect(screen.getByText('42')).toBeInTheDocument();
    });

    test('renders voteScore as 0 (not undefined) for a new question', () => {
        render(<QuestionCard question={makeQuestion({ voteScore: 0 })} />);
        expect(screen.getByText('0')).toBeInTheDocument();
    });

    test('renders author username', () => {
        render(<QuestionCard question={makeQuestion()} />);
        expect(screen.getByText('johndoe')).toBeInTheDocument();
    });

    test('renders "Bot Answered" badge when status is answered', () => {
        render(<QuestionCard question={makeQuestion({ status: 'answered' })} />);
        expect(screen.getByText('Bot Answered')).toBeInTheDocument();
    });

    test('does NOT render "Bot Answered" badge when status is open', () => {
        render(<QuestionCard question={makeQuestion({ status: 'open' })} />);
        expect(screen.queryByText('Bot Answered')).not.toBeInTheDocument();
    });

    test('renders the answer count', () => {
        render(<QuestionCard question={makeQuestion({ answerCount: 3 })} />);
        expect(screen.getByText('3')).toBeInTheDocument();
    });

    test('title links to the question detail page', () => {
        render(<QuestionCard question={makeQuestion({ _id: 'q99' })} />);
        const link = screen.getByRole('link');
        expect(link).toHaveAttribute('href', '/questions/q99');
    });

    test('renders author initial avatar when no avatar URL provided', () => {
        render(<QuestionCard question={makeQuestion({ author: { _id: 'u1', username: 'johndoe' } })} />);
        expect(screen.getByText('J')).toBeInTheDocument(); // Initial of 'johndoe'
    });
});
