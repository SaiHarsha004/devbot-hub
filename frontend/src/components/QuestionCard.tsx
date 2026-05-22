import { memo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Bot } from 'lucide-react';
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
    status: string;
    author: {
        _id: string;
        username: string;
        avatar?: string;
    };
}

const QuestionCard = memo(function QuestionCard({ question }: { question: QuestionProps }) {
    return (
        <div className="group rounded-lg border border-border bg-card p-4 sm:p-5 shadow-sm transition-all hover:border-primary/50 hover:shadow-md break-words overflow-hidden">
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                
                {/* Right Column: Content (Top on Mobile) */}
                <div className="flex-1 space-y-2 order-1 sm:order-2 min-w-0">
                    <Link href={`/questions/${question._id}`}>
                        <h3 className="text-base sm:text-lg font-semibold tracking-tight text-foreground hover:text-primary transition-colors line-clamp-2">
                            {question.title}
                        </h3>
                    </Link>

                    <p className="text-sm text-muted-foreground line-clamp-2">
                        {question.content.replace(/[#*`_~\[\]]/g, '') /* Simple Markdown strip for preview */}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-y-3 pt-2">
                        <div className="flex flex-wrap items-center gap-2">
                            {question.tags.map((tag) => (
                                <TagBadge 
                                    key={tag}
                                    tag={tag}
                                />
                            ))}
                        </div>

                        <div className="flex items-center gap-3">
                            {question.status === 'answered' && (
                                <span className="inline-flex items-center gap-1 rounded bg-accent/10 px-2 py-1 text-xs font-semibold text-accent border border-accent/20">
                                    <Bot className="h-3.5 w-3.5" />
                                    <span className="hidden sm:inline">Bot Answered</span>
                                </span>
                            )}
                            
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                {question.author.avatar ? (
                                    <Image src={question.author.avatar} alt={question.author.username} width={20} height={20} className="h-5 w-5 rounded-full object-cover border border-border" />
                                ) : (
                                    <div className="h-5 w-5 rounded-full bg-secondary flex items-center justify-center border border-border">
                                        <span className="text-[10px] font-medium text-secondary-foreground">{question.author.username.charAt(0).toUpperCase()}</span>
                                    </div>
                                )}
                                <span className="font-medium hover:text-foreground cursor-pointer transition-colors max-w-[80px] sm:max-w-[150px] truncate">{question.author.username}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Left Column: Stats (Bottom on Mobile) */}
                <div className="flex flex-row sm:flex-col items-center sm:items-center justify-between sm:justify-start gap-4 sm:gap-4 shrink-0 sm:w-16 order-2 sm:order-1 pt-3 border-t border-border/50 sm:pt-0 sm:border-t-0">
                    <div className="flex items-center sm:flex-col gap-2">
                        <VoteButtons
                            targetId={question._id}
                            targetType="question"
                            initialScore={question.voteScore}
                            initialVote={question.userVote}
                            authorId={question.author._id}
                            className="flex flex-row sm:flex-col items-center gap-2"
                        />
                    </div>
                    
                    <div className={`flex flex-row sm:flex-col items-center gap-1.5 sm:gap-1 ${question.answerCount > 0 ? (question.status === 'answered' ? 'text-primary sm:border border-primary/50 sm:bg-primary/10 px-2 py-1 rounded-md' : 'text-foreground sm:border border-border px-2 py-1 rounded-md') : 'text-muted-foreground px-2 py-1'}`}>
                        <span className="font-bold tabular-nums text-sm leading-none">{question.answerCount}</span>
                        <span className="text-[10px] sm:text-[10px] font-medium uppercase tracking-wider">answers</span>
                    </div>
                </div>

            </div>
        </div>
    );
});

export default QuestionCard;
