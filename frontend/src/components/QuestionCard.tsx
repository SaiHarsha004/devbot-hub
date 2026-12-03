'use client';

import { memo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Bot, Eye, Clock } from 'lucide-react';
import VoteButtons from './VoteButtons';
import TagBadge from './TagBadge';

interface QuestionProps {
    _id: string;
    title: string;
    content: string;
    tags: string[];
    voteScore: number;
    userVote?: 1 | -1 | 0;
    answerCount: number;
    views?: number;
    createdAt?: string;
    status: string;
    author: {
        _id: string;
        username: string;
        avatar?: string;
    };
}

function formatRelativeDate(dateStr?: string) {
    if (!dateStr) return '';
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString();
}

const QuestionCard = memo(function QuestionCard({ question }: { question: QuestionProps }) {
    const router = useRouter();

    const handleAuthorFilter = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (question.author?._id) {
            router.push(`/?author=${encodeURIComponent(question.author._id)}&authorName=${encodeURIComponent(question.author.username)}`);
        }
    };

    return (
        <article className="group rounded-xl border border-border bg-card p-4 sm:p-5 shadow-sm transition-all hover:border-primary/40 hover:shadow-md break-words overflow-hidden">
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-5">

                {/* Right Column: Content (Top on Mobile) */}
                <div className="flex-1 space-y-2.5 order-1 sm:order-2 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                        <Link href={`/questions/${question._id}`} className="focus:outline-none focus-visible:underline">
                            <h3 className="text-base sm:text-lg font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors line-clamp-2">
                                {question.title}
                            </h3>
                        </Link>
                    </div>

                    <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                        {question.content.replace(/[#*`_~\[\]]/g, '')}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-y-3 pt-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                            {question.tags.map((tag) => (
                                <TagBadge key={tag} tag={tag} />
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
                            {question.status === 'answered' && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/12 px-2 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                                    <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Bot Answered</span>
                                </span>
                            )}

                            {typeof question.views === 'number' && (
                                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums" title={`${question.views} views`}>
                                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                    {question.views}
                                </span>
                            )}

                            {question.createdAt && (
                                <span className="hidden md:inline-flex items-center gap-1 text-xs text-muted-foreground">
                                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                    {formatRelativeDate(question.createdAt)}
                                </span>
                            )}

                            <button
                                type="button"
                                onClick={handleAuthorFilter}
                                title={`Filter questions by ${question.author?.username ?? 'author'}`}
                                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer rounded-md px-1.5 py-0.5 hover:bg-secondary"
                            >
                                {question.author?.avatar ? (
                                    <Image
                                        src={question.author.avatar}
                                        alt={question.author.username}
                                        width={20}
                                        height={20}
                                        className="h-5 w-5 rounded-full object-cover border border-border"
                                    />
                                ) : (
                                    <div className="h-5 w-5 rounded-full bg-primary/15 flex items-center justify-center border border-primary/25">
                                        <span className="text-[10px] font-bold text-primary">
                                            {(question.author?.username || 'U').charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                )}
                                <span className="font-medium max-w-[110px] truncate">{question.author?.username || 'Unknown'}</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Left Column: Stats (Bottom on Mobile) */}
                <div className="flex flex-row sm:flex-col items-center justify-between sm:justify-start gap-4 sm:gap-3 shrink-0 sm:w-16 order-2 sm:order-1 pt-3 border-t border-border/60 sm:pt-0 sm:border-t-0">
                    <VoteButtons
                        targetId={question._id}
                        targetType="question"
                        initialScore={question.voteScore}
                        initialVote={question.userVote}
                        authorId={question.author?._id}
                        className="flex flex-row sm:flex-col items-center gap-1.5"
                    />

                    <div
                        className={`flex flex-row sm:flex-col items-center gap-1.5 sm:gap-0.5 px-2.5 py-1.5 rounded-lg border ${
                            question.answerCount > 0
                                ? question.status === 'answered'
                                    ? 'text-emerald-700 dark:text-emerald-300 border-emerald-500/35 bg-emerald-500/10'
                                    : 'text-foreground border-border bg-secondary/50'
                                : 'text-muted-foreground border-border/60 bg-muted/40'
                        }`}
                    >
                        <span className="font-bold tabular-nums text-sm leading-none">{question.answerCount}</span>
                        <span className="text-[10px] font-semibold uppercase tracking-wider">answers</span>
                    </div>
                </div>

            </div>
        </article>
    );
});

export default QuestionCard;
