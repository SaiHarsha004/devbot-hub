import React, { KeyboardEvent, useState } from 'react';
import { X, Tag as TagIcon } from 'lucide-react';

interface TagInputProps {
    tags: string[];
    onChange: (tags: string[]) => void;
}

export default function TagInput({ tags, onChange }: TagInputProps) {
    const [inputValue, setInputValue] = useState('');

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const newTag = inputValue.trim().toLowerCase();
            
            if (newTag && !tags.includes(newTag) && tags.length < 5) {
                onChange([...tags, newTag]);
                setInputValue('');
            }
        }
    };

    const removeTag = (tagToRemove: string) => {
        onChange(tags.filter(tag => tag !== tagToRemove));
    };

    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground mb-1">
                Tags
            </label>
            <div className="flex flex-wrap items-center gap-2 p-2 rounded-md border border-border bg-background focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all">
                {tags.map((tag) => (
                    <span 
                        key={tag}
                        className="inline-flex items-center gap-1 rounded bg-secondary px-2 py-1 text-sm font-medium text-secondary-foreground"
                    >
                        {tag}
                        <button
                            type="button"
                            onClick={() => removeTag(tag)}
                            className="text-muted-foreground hover:text-foreground focus:outline-none"
                        >
                            <X className="h-3 w-3" />
                        </button>
                    </span>
                ))}
                
                <div className="flex items-center flex-1 min-w-[120px]">
                    <TagIcon className="h-4 w-4 text-muted-foreground mr-1.5" />
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={tags.length >= 5}
                        placeholder={tags.length >= 5 ? "Maximum 5 tags reached" : "Type a tag and press Enter"}
                        className="flex-1 bg-transparent px-1 py-0.5 text-sm text-foreground placeholder-muted-foreground focus:outline-none disabled:cursor-not-allowed"
                    />
                </div>
            </div>
            <p className="text-xs text-muted-foreground">Add up to 5 tags to describe what your question is about.</p>
        </div>
    );
}
