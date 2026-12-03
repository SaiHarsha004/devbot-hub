'use client';

import { useEffect, useState, Suspense, useTransition } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getQuestions } from '@/lib/api';
import QuestionCard from '@/components/QuestionCard';
import QuestionCardSkeleton from '@/components/QuestionCardSkeleton';
import SearchBar from '@/components/SearchBar';
import { CardStack } from '@/components/ui/card-stack';
import { Spinner } from '@/components/ui/spinner';
import {
    Flame,
    Clock,
    Tag as TagIcon,
    SearchX,
    Sparkles,
    Award,
    Bot,
    ChevronLeft,
    ChevronRight,
    CheckCircle2,
    HelpCircle,
    Layers,
    ArrowRight,
    User as UserIcon,
} from 'lucide-react';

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

type SortOption = 'newest' | 'trending' | 'votes';
type StatusOption = 'all' | 'answered' | 'open';

function HomeContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    const [questions, setQuestions] = useState<QuestionType[]>([]);
    const [total, setTotal] = useState(0);
    const [pages, setPages] = useState(1);
    const [initialLoading, setInitialLoading] = useState(true);
    const [isFetching, setIsFetching] = useState(false);

    const activeTag = searchParams.get('tag');
    const activeQuery = searchParams.get('q');
    const activeAuthor = searchParams.get('author');
    const activeAuthorName = searchParams.get('authorName');
    const rawSort = searchParams.get('sort');
    const sortBy: SortOption = rawSort === 'trending' ? 'trending' : rawSort === 'votes' ? 'votes' : 'newest';
    const rawStatus = searchParams.get('status');
    const statusFilter: StatusOption = rawStatus === 'answered' ? 'answered' : rawStatus === 'open' ? 'open' : 'all';
    const currentPage = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

    useEffect(() => {
        let cancelled = false;

        const fetchQuestions = async () => {
            try {
                setIsFetching(true);
                const params: Record<string, string | number> = {
                    page: currentPage,
                    limit: 10,
                };
                if (sortBy !== 'newest') params.sort = sortBy;
                if (statusFilter !== 'all') params.status = statusFilter;
                if (activeTag) params.tag = activeTag;
                if (activeQuery) params.q = activeQuery;
                if (activeAuthor) params.author = activeAuthor;

                const res = await getQuestions(params);
                if (!cancelled && res.success) {
                    setQuestions(res.data);
                    setTotal(res.total ?? res.data.length);
                    setPages(res.pages ?? 1);
                }
            } catch (error) {
                console.error('Failed to fetch questions:', error);
            } finally {
                if (!cancelled) {
                    setIsFetching(false);
                    setInitialLoading(false);
                }
            }
        };

        fetchQuestions();
        return () => {
            cancelled = true;
        };
    }, [sortBy, statusFilter, activeTag, activeQuery, activeAuthor, currentPage]);

    const updateParam = (key: string, value: string | null) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value) {
            params.set(key, value);
        } else {
            params.delete(key);
        }
        if (key !== 'page') {
            params.delete('page');
        }
        const qs = params.toString();
        startTransition(() => {
            router.push(qs ? `/?${qs}` : '/');
        });
    };

    const handleClearFilters = () => {
        startTransition(() => {
            router.push('/');
        });
    };

    const hasFilters = !!activeTag || !!activeQuery || !!activeAuthor || statusFilter !== 'all';

    const highlightCards = questions.slice(0, 4).map((q) => ({
        id: q._id,
        href: `/questions/${q._id}`,
        title: q.title,
        excerpt: q.content.replace(/[#*`_~\[\]]/g, ''),
        authorName: q.author?.username || 'Developer',
        tags: q.tags,
        answerCount: q.answerCount,
    }));

    return (
        <div className="py-2">
            <div className="flex flex-col lg:flex-row gap-8">

                {/* Main Content Area */}
                <div className="flex-1 min-w-0">
                    <div className="mb-6 flex flex-col gap-4">
                        <SearchBar />

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2 flex-wrap">
                                    {activeAuthor ? (
                                        <>
                                            <UserIcon className="h-6 w-6 text-primary" aria-hidden="true" />
                                            <span>Questions by {activeAuthorName || 'Author'}</span>
                                        </>
                                    ) : activeQuery && activeTag ? (
                                        <>Results for &quot;{activeQuery}&quot; in [{activeTag}]</>
                                    ) : activeQuery ? (
                                        <>Search: &quot;{activeQuery}&quot;</>
                                    ) : activeTag ? (
                                        <>
                                            <TagIcon className="h-6 w-6 text-primary" aria-hidden="true" />
                                            <span>Questions tagged [{activeTag}]</span>
                                        </>
                                    ) : (
                                        'All Questions'
                                    )}
                                </h1>
                                {!initialLoading && (
                                    <p className="text-xs text-muted-foreground mt-1 tabular-nums">
                                        {total} {total === 1 ? 'question' : 'questions'} found
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center gap-2 flex-wrap shrink-0">
                                {hasFilters && (
                                    <button
                                        type="button"
                                        onClick={handleClearFilters}
                                        className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors px-2.5 py-1.5 rounded-md border border-border bg-card cursor-pointer"
                                    >
                                        Clear filters
                                    </button>
                                )}

                                {/* Sorting Tabs */}
                                <div role="group" aria-label="Sort questions" className="flex p-1 gap-1 bg-secondary/70 rounded-lg shrink-0 border border-border">
                                    <button
                                        type="button"
                                        onClick={() => updateParam('sort', null)}
                                        aria-pressed={sortBy === 'newest'}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-all cursor-pointer ${
                                            sortBy === 'newest'
                                                ? 'bg-card text-foreground shadow-sm ring-1 ring-border'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>Newest</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => updateParam('sort', 'trending')}
                                        aria-pressed={sortBy === 'trending'}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-all cursor-pointer ${
                                            sortBy === 'trending'
                                                ? 'bg-card text-foreground shadow-sm ring-1 ring-border'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>Trending</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => updateParam('sort', 'votes')}
                                        aria-pressed={sortBy === 'votes'}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-all cursor-pointer ${
                                            sortBy === 'votes'
                                                ? 'bg-card text-foreground shadow-sm ring-1 ring-border'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        <Award className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>Top Voted</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Status Filter Chips */}
                        <div role="group" aria-label="Filter by status" className="flex items-center gap-2 flex-wrap">
                            <button
                                type="button"
                                onClick={() => updateParam('status', null)}
                                aria-pressed={statusFilter === 'all'}
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                                    statusFilter === 'all'
                                        ? 'bg-primary text-primary-foreground border-primary'
                                        : 'bg-card text-muted-foreground border-border hover:text-foreground'
                                }`}
                            >
                                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                                All
                            </button>
                            <button
                                type="button"
                                onClick={() => updateParam('status', 'answered')}
                                aria-pressed={statusFilter === 'answered'}
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                                    statusFilter === 'answered'
                                        ? 'bg-emerald-600 text-white border-emerald-600'
                                        : 'bg-card text-muted-foreground border-border hover:text-foreground'
                                }`}
                            >
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Answered
                            </button>
                            <button
                                type="button"
                                onClick={() => updateParam('status', 'open')}
                                aria-pressed={statusFilter === 'open'}
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                                    statusFilter === 'open'
                                        ? 'bg-amber-600 text-white border-amber-600'
                                        : 'bg-card text-muted-foreground border-border hover:text-foreground'
                                }`}
                            >
                                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                Open
                            </button>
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
                        <>
                            <div className={`space-y-4 transition-opacity duration-200 ${isFetching || isPending ? 'opacity-60 pointer-events-none' : 'opacity-100'}`}>
                                {questions.map((q) => (
                                    <QuestionCard key={q._id} question={q} />
                                ))}
                            </div>

                            {pages > 1 && (
                                <nav aria-label="Pagination" className="mt-8 flex items-center justify-between border-t border-border pt-4">
                                    <button
                                        type="button"
                                        disabled={currentPage <= 1}
                                        onClick={() => updateParam('page', String(currentPage - 1))}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                    >
                                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                                        Previous
                                    </button>
                                    <span className="text-sm text-muted-foreground tabular-nums">
                                        Page <strong className="text-foreground">{currentPage}</strong> of <strong className="text-foreground">{pages}</strong>
                                    </span>
                                    <button
                                        type="button"
                                        disabled={currentPage >= pages}
                                        onClick={() => updateParam('page', String(currentPage + 1))}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                    >
                                        Next
                                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                </nav>
                            )}
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center p-10 text-center border border-dashed border-border rounded-xl bg-card py-16">
                            <SearchX className="h-12 w-12 text-muted-foreground mb-4" aria-hidden="true" />
                            <h3 className="text-lg font-semibold text-foreground">No questions found</h3>
                            <p className="text-sm text-muted-foreground mt-2 max-w-sm mb-6">
                                {hasFilters
                                    ? 'No questions matched your current search or filters.'
                                    : 'Be the first to ask a question and get instant AI + developer answers!'}
                            </p>
                            {hasFilters ? (
                                <button
                                    type="button"
                                    onClick={handleClearFilters}
                                    className="inline-flex items-center justify-center rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary/80 transition-colors cursor-pointer"
                                >
                                    Clear all filters
                                </button>
                            ) : (
                                <Link
                                    href="/ask"
                                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
                                >
                                    Ask the first question
                                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </Link>
                            )}
                        </div>
                    )}
                </div>

                {/* Right Column: Featured Cards & AI Collective */}
                <aside aria-label="Highlights and AI collective" className="hidden lg:flex flex-col w-88 shrink-0 space-y-6 pt-1">
                    {highlightCards.length > 0 && (
                        <div className="rounded-xl border border-border bg-card/60 p-4">
                            <div className="flex items-center gap-2 mb-1 text-muted-foreground font-semibold uppercase tracking-wider text-xs">
                                <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
                                <span>Top Selections</span>
                            </div>
                            <CardStack items={highlightCards} />
                        </div>
                    )}

                    <div className="rounded-xl border border-border bg-card p-5 space-y-4">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
                                <Bot className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <div>
                                <h2 className="text-sm font-semibold text-foreground">AI Agent Collective</h2>
                                <p className="text-xs text-muted-foreground">3 models + automated critic</p>
                            </div>
                        </div>
                        <ul className="space-y-2 text-xs">
                            <li className="flex items-center justify-between rounded-lg bg-secondary/60 px-3 py-2">
                                <span className="font-medium text-purple-600 dark:text-purple-400">Claude</span>
                                <span className="text-muted-foreground">Architecture &amp; reasoning</span>
                            </li>
                            <li className="flex items-center justify-between rounded-lg bg-secondary/60 px-3 py-2">
                                <span className="font-medium text-emerald-600 dark:text-emerald-400">GPT</span>
                                <span className="text-muted-foreground">Async &amp; backend patterns</span>
                            </li>
                            <li className="flex items-center justify-between rounded-lg bg-secondary/60 px-3 py-2">
                                <span className="font-medium text-cyan-600 dark:text-cyan-400">Gemini</span>
                                <span className="text-muted-foreground">Full-stack synthesis</span>
                            </li>
                        </ul>
                        <Link
                            href="/agents"
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
                        >
                            <span>Inspect AI Agents</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                    </div>
                </aside>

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
