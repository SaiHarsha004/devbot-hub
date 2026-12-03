'use client';

import React, { KeyboardEvent, useState, useId } from 'react';
import { X, Tag as TagIcon, Plus } from 'lucide-react';

interface TagInputProps {
    tags: string[];
    onChange: (tags: string[]) => void;
    errorId?: string;
}

export default function TagInput({ tags, onChange, errorId }: TagInputProps) {
    const [inputValue, setInputValue] = useState('');
    const inputId = useId();

    const addTag = (raw: string) => {
        const cleaned = raw
            .split(',')
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean);

        if (cleaned.length === 0) return;

        const next = [...tags];
        for (const t of cleaned) {
            if (!next.includes(t) && next.length < 5) {
                next.push(t);
            }
        }
        if (next.length !== tags.length) {
            onChange(next);
        }
        setInputValue('');
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            e.stopPropagation();
            addTag(inputValue);
        } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
            onChange(tags.slice(0, -1));
        }
    };

    const removeTag = (tagToRemove: string) => {
        onChange(tags.filter((tag) => tag !== tagToRemove));
    };

    return (
        <div className="space-y-2">
            <label htmlFor={inputId} className="block text-sm font-medium text-foreground">
                Tags <span aria-hidden="true" className="text-destructive">*</span>
            </label>
            <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-lg border border-border bg-background focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all">
                {tags.map((tag) => (
                    <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-md bg-primary/12 text-primary border border-primary/25 px-2.5 py-1 text-xs font-semibold"
                    >
                        <span>{tag}</span>
                        <button
                            type="button"
                            onClick={() => removeTag(tag)}
                            aria-label={`Remove tag ${tag}`}
                            className="text-primary/70 hover:text-primary focus:outline-none cursor-pointer"
                        >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                    </span>
                ))}

                <div className="flex items-center flex-1 min-w-[160px] gap-2">
                    <TagIcon className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
                    <input
                        id={inputId}
                        type="text"
                        data-tag-input="true"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        onKeyUp={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                e.stopPropagation();
                            }
                        }}
                        onBlur={() => addTag(inputValue)}
                        disabled={tags.length >= 5}
                        aria-describedby={errorId}
                        placeholder={tags.length >= 5 ? 'Maximum 5 tags reached' : 'e.g. react, nextjs — press Enter or Add'}
                        className="flex-1 bg-transparent px-1 py-1 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed"
                    />
                    {inputValue.trim() && tags.length < 5 && (
                        <button
                            type="button"
                            onClick={() => addTag(inputValue)}
                            className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground hover:bg-secondary/80 cursor-pointer shrink-0"
                        >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                            Add
                        </button>
                    )}
                </div>
            </div>
            <p className="text-xs text-muted-foreground">
                Add 1 to 5 tags ({tags.length}/5 added). Press Enter or comma after each tag.
            </p>
        </div>
    );
}
