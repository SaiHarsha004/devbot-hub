'use client';

import { memo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

interface TagBadgeProps {
    tag: string;
    className?: string;
}

const TagBadge = memo(function TagBadge({ tag, className = '' }: TagBadgeProps) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const isActive = searchParams.get('tag') === tag;

    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const params = new URLSearchParams(searchParams.toString());
        if (isActive) {
            params.delete('tag');
        } else {
            params.set('tag', tag);
        }
        params.delete('page');

        const qs = params.toString();
        router.push(qs ? `/?${qs}` : '/');
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            aria-pressed={isActive}
            className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer border ${
                isActive
                    ? 'bg-primary text-primary-foreground border-primary hover:bg-primary/90'
                    : 'bg-secondary text-secondary-foreground border-border/60 hover:bg-primary/10 hover:text-primary hover:border-primary/30'
            } ${className}`}
        >
            {tag}
        </button>
    );
});

export default TagBadge;
