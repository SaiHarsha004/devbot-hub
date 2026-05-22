'use client';

import { useState, FormEvent, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function SearchBar() {
    const router = useRouter();
    const searchParams = useSearchParams();
    
    // Initialize state from URL if present
    const [query, setQuery] = useState(searchParams.get('q') || '');

    // Keep query synced with URL if it changes externally (e.g. Clear Filters)
    useEffect(() => {
        setQuery(searchParams.get('q') || '');
    }, [searchParams]);

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        
        const params = new URLSearchParams(searchParams.toString());
        if (query.trim()) {
            params.set('q', query.trim());
        } else {
            params.delete('q');
        }
        
        // Reset to page 1 on new search
        params.delete('page');
        
        router.push(`/?${params.toString()}`);
    };

    return (
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-2 w-full max-w-2xl relative" suppressHydrationWarning>
            <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-muted-foreground">
                    <Search className="h-4 w-4" />
                </div>
                <Input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search questions..."
                    className="pl-10 bg-background/50 h-10"
                    suppressHydrationWarning
                />
            </div>
            <button
                type="submit"
                className="inline-flex justify-center items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background transition-colors"
                suppressHydrationWarning
            >
                Search
            </button>
        </form>
    );
}
