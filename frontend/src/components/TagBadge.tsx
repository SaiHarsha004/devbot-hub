import { memo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

interface TagBadgeProps {
    tag: string;
    className?: string;
}

const TagBadge = memo(function TagBadge({ tag, className = '' }: TagBadgeProps) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const params = new URLSearchParams(searchParams.toString());
        
        // If the tag is already active, we shouldn't necessarily toggle it here unless asked, 
        // but the spec just says:
        // When user clicks a tag: router.push(`/?tag=${tag}`)
        // If search already exists: router.push(`/?q=${query}&tag=${tag}`)
        // This is easiest done by setting the tag param and pushing.
        
        params.set('tag', tag);
        
        // Reset to page 1 when filtering
        params.delete('page');

        router.push(`/?${params.toString()}`);
    };

    const isActive = searchParams.get('tag') === tag;

    return (
        <span
            onClick={handleClick}
            className={`inline-flex items-center rounded px-2 py-1 text-xs font-medium text-white transition-colors cursor-pointer ${
                isActive 
                ? 'bg-primary text-primary-foreground hover:bg-primary/90' 
                : 'bg-gray-700 hover:bg-gray-600'
            } ${className}`}
        >
            {tag}
        </span>
    );
});

export default TagBadge;
