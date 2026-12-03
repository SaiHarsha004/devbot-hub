'use client';

import { useEffect, useState, useId } from 'react';
import Link from 'next/link';
import { getTags } from '@/lib/api';
import { Hash, Search, CheckCircle2, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface TagItem {
    name: string;
    count: number;
    answeredCount: number;
}

export default function TagsPage() {
    const [tags, setTags] = useState<TagItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const searchId = useId();

    useEffect(() => {
        getTags()
            .then((res) => {
                if (res.success && Array.isArray(res.data)) {
                    setTags(res.data);
                }
            })
            .catch((err) => console.error('Failed to fetch tags:', err))
            .finally(() => setLoading(false));
    }, []);

    const filtered = tags.filter((t) =>
        t.name.toLowerCase().includes(filter.trim().toLowerCase())
    );

    return (
        <div className="mx-auto max-w-6xl py-4 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-5">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                        Tags Directory
                    </h1>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                        Browse developer topics and filter questions by technology stack.
                    </p>
                </div>

                <search className="w-full sm:w-72">
                    <label htmlFor={searchId} className="visually-hidden">
                        Filter tags
                    </label>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        <Input
                            id={searchId}
                            type="search"
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            placeholder="Filter tags..."
                            className="pl-9 bg-card"
                        />
                    </div>
                </search>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="h-28 rounded-xl border border-border bg-card animate-pulse" />
                    ))}
                </div>
            ) : filtered.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtered.map((tag) => (
                        <Link
                            key={tag.name}
                            href={`/?tag=${encodeURIComponent(tag.name)}`}
                            className="group rounded-xl border border-border bg-card p-5 shadow-sm hover:border-primary/50 hover:shadow-md transition-all flex flex-col justify-between gap-4"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary/12 px-3 py-1 text-sm font-semibold text-primary border border-primary/25">
                                    <Hash className="h-3.5 w-3.5" aria-hidden="true" />
                                    {tag.name}
                                </span>
                                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" aria-hidden="true" />
                            </div>
                            <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/50">
                                <span className="tabular-nums font-medium text-foreground">
                                    {tag.count} {tag.count === 1 ? 'question' : 'questions'}
                                </span>
                                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-medium tabular-nums">
                                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    {tag.answeredCount} answered
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
                    <p className="text-sm font-medium text-foreground">No matching tags found</p>
                    <p className="text-xs text-muted-foreground mt-1">Try a different keyword or clear your filter.</p>
                </div>
            )}
        </div>
    );
}
