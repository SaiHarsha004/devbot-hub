'use client';

import { useState, FormEvent, useEffect, useId } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function SearchBar() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const inputId = useId();

    const [query, setQuery] = useState(searchParams.get('q') || '');

    useEffect(() => {
        setQuery(searchParams.get('q') || '');
    }, [searchParams]);

    const applySearch = (value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value.trim()) {
            params.set('q', value.trim());
        } else {
            params.delete('q');
        }
        params.delete('page');
        const qs = params.toString();
        router.push(qs ? `/?${qs}` : '/');
    };

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        applySearch(query);
    };

    const handleClear = () => {
        setQuery('');
        applySearch('');
    };

    return (
        <search>
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 w-full relative" suppressHydrationWarning>
                <label htmlFor={inputId} className="visually-hidden">
                    Search questions by title, content, or tag
                </label>
                <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-muted-foreground">
                        <Search className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <Input
                        id={inputId}
                        name="q"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search questions by keyword, code, or tag..."
                        enterKeyHint="search"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        className="pl-10 pr-9 bg-card h-10 border-border"
                        suppressHydrationWarning
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={handleClear}
                            aria-label="Clear search query"
                            className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                            <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                    )}
                </div>
                <button
                    type="submit"
                    className="inline-flex justify-center items-center rounded-lg bg-primary px-5 h-10 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors cursor-pointer shrink-0"
                    suppressHydrationWarning
                >
                    Search
                </button>
            </form>
        </search>
    );
}
