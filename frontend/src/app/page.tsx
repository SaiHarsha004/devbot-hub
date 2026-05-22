'use client';

import { useEffect, useState, Suspense, useTransition } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { getQuestions } from '@/lib/api';
import QuestionCard from '@/components/QuestionCard';
import QuestionCardSkeleton from '@/components/QuestionCardSkeleton';
import SearchBar from '@/components/SearchBar';
import { CardStack } from '@/components/ui/card-stack';
import { InteractiveHoverButton } from '@/components/ui/interactive-hover-button';
import { AvatarCircles } from '@/components/ui/avatar-circles';
import { ImagesBadge } from '@/components/ui/images-badge';
import { Spinner } from '@/components/ui/spinner';
import { Flame, Clock, Tag as TagIcon, SearchX, Sparkles } from 'lucide-react';

interface QuestionType {
    _id: string;
    title: string;
    content: string;
    tags: string[];
    voteScore: number;
    userVote?: 1 | -1 | 0;
    author: {
        _id: string;
        username: string;
        avatar?: string;
    };
    views: number;
    answerCount: number;
    createdAt: string;
    status: string;
    botsTriggered: boolean;
}

function HomeContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    const [questions, setQuestions] = useState<QuestionType[]>([]);
    const [initialLoading, setInitialLoading] = useState(true);
    const [isFetching, setIsFetching] = useState(false);
    const [sortBy, setSortBy] = useState<'newest' | 'trending'>('newest');

    const activeTag = searchParams.get('tag');
    const activeQuery = searchParams.get('q');



    useEffect(() => {
        fetchQuestions();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sortBy, activeTag, activeQuery]);

    const fetchQuestions = async () => {
        try {
            setIsFetching(true);
            if (questions.length === 0) setInitialLoading(true);
            const params: Record<string, string> = {};
            if (sortBy === 'trending') params.sort = 'trending';
            if (activeTag) params.tag = activeTag;
            if (activeQuery) params.q = activeQuery;
            
            const res = await getQuestions(params);
            if (res.success) {
                setQuestions(res.data);
            }
        } catch (error) {
            console.error("Failed to fetch questions:", error);
        } finally {
            setIsFetching(false);
            setInitialLoading(false);
        }
    };

    const handleClearFilters = () => {
        startTransition(() => {
            router.push('/');
        });
    };



    const hasFilters = !!activeTag || !!activeQuery;

    const highlightCards = questions.slice(0, 4).map((q, i) => ({
        id: i,
        name: q.author.username,
        designation: q.tags.join(' • '),
        content: (
            <div className="h-full flex flex-col justify-between">
                <div>
                    <h3 className="font-bold text-foreground mb-2 line-clamp-1">{q.title}</h3>
                    <p className="text-sm text-balance leading-relaxed line-clamp-3">
                        {q.content.replace(/[#*`_~\[\]]/g, '')}
                    </p>
                </div>
                <div className="mt-4 pt-4 border-t border-border/50 flex items-center justify-between">
                    <AvatarCircles 
                        numPeople={q.answerCount}
                        avatarUrls={[{
                            imageUrl: q.author.avatar || `https://ui-avatars.com/api/?name=${q.author.username}&background=random`,
                            profileUrl: `/questions/${q._id}`
                        }]}
                    />
                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Top Question</span>
                </div>
            </div>
        )
    }));

    return (
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col lg:flex-row gap-8">
                
                {/* Main Content Area */}
                <div className="flex-1 min-w-0">
                    <div className="mb-6 flex flex-col gap-4">
                        <SearchBar key={activeQuery || 'empty'} />
                        
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
                                {activeQuery && activeTag ? (
                                    <>Results for &quot;{activeQuery}&quot; in [{activeTag}]</>
                                ) : activeQuery ? (
                                    <>Search: &quot;{activeQuery}&quot;</>
                                ) : activeTag ? (
                                    <>
                                        <TagIcon className="h-6 w-6 text-primary" />
                                        Questions tagged [{activeTag}]
                                    </>
                                ) : (
                                    "All Questions"
                                )}
                            </h1>

                            <div className="flex items-center gap-2 shrink-0">
                                {hasFilters && (
                                    <button
                                        onClick={handleClearFilters}
                                        className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5"
                                        suppressHydrationWarning
                                    >
                                        Clear Filters
                                    </button>
                                )}
                                
                                {/* Sorting Tabs */}
                                <div className="flex p-1 space-x-1 bg-secondary/50 rounded-lg shrink-0 border border-border">
                                    <button
                                        onClick={() => setSortBy('newest')}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md transition-all ${sortBy === 'newest' ? 'bg-background text-foreground shadow-sm ring-1 ring-border' : 'text-muted-foreground hover:text-foreground'}`}
                                        suppressHydrationWarning
                                    >
                                        <Clock className="h-4 w-4" />
                                        <span className="hidden sm:inline">Newest</span>
                                    </button>
                                    <button
                                        onClick={() => setSortBy('trending')}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md transition-all ${sortBy === 'trending' ? 'bg-background text-foreground shadow-sm ring-1 ring-border' : 'text-muted-foreground hover:text-foreground'}`}
                                        suppressHydrationWarning
                                    >
                                        <Flame className="h-4 w-4" />
                                        <span className="hidden sm:inline">Trending</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Question Feed */}
                    {initialLoading ? (
                        <div className="space-y-4 pt-1">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <QuestionCardSkeleton key={i} />
                            ))}
                        </div>
                    ) : questions.length > 0 ? (
                        <div className={`space-y-4 transition-opacity duration-200 ${isFetching || isPending ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                            {questions.map((q: QuestionType) => (
                                <QuestionCard key={q._id} question={q as unknown as React.ComponentProps<typeof QuestionCard>['question']} />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-border rounded-xl bg-card border-muted-foreground/20 py-16">
                            {hasFilters ? (
                                <SearchX className="h-12 w-12 text-muted-foreground mb-4" />
                            ) : (
                                <ImagesBadge 
                                    text="DevBot Knowledge Base" 
                                    images={[
                                        'https://upload.wikimedia.org/wikipedia/commons/a/a7/React-icon.svg',
                                        'https://upload.wikimedia.org/wikipedia/commons/d/d9/Node.js_logo.svg',
                                        'https://upload.wikimedia.org/wikipedia/commons/4/4c/Typescript_logo_2020.svg'
                                    ]}
                                    className="mb-8 scale-[1.35]"
                                />
                            )}
                            <h3 className="text-lg font-medium text-foreground">No questions found</h3>
                            <p className="text-sm text-muted-foreground mt-2 max-w-sm mb-6">
                                {hasFilters 
                                    ? "Try another search or remove filters." 
                                    : "Be the first to ask a question and get an AI-powered answer!"}
                            </p>
                            {hasFilters ? (
                                <button 
                                    onClick={handleClearFilters}
                                    className="inline-flex items-center justify-center rounded-md bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary/80 focus:outline-none transition-colors"
                                    suppressHydrationWarning
                                >
                                    Clear all filters
                                </button>
                            ) : (
                                <InteractiveHoverButton
                                    onClick={() => router.push('/ask')}
                                >
                                    Ask the first question
                                </InteractiveHoverButton>
                            )}
                        </div>
                    )}
                </div>

                {/* Right Column: Featured Cards */}
                <div className="hidden lg:flex flex-col w-96 shrink-0 space-y-8 pt-4">
                    <div className="flex flex-col items-center">
                        <div className="flex items-center gap-2 mb-6 self-start pl-4 text-muted-foreground font-semibold uppercase tracking-wider text-xs">
                            <Sparkles className="h-4 w-4" /> Top Selections
                        </div>
                        {highlightCards.length > 0 && (
                            <div className="px-4">
                                <CardStack items={highlightCards} />
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}

export default function Home() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center py-20 px-4"><Spinner className="h-8 w-8 text-primary" /></div>}>
            <HomeContent />
        </Suspense>
    );
}
