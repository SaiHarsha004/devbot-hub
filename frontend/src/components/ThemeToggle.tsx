'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type Scheme = 'light' | 'dark';

function getSystemScheme(): Scheme {
    if (typeof window === 'undefined') return 'light';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getEffectiveScheme(): Scheme {
    if (typeof window === 'undefined') return 'light';
    try {
        const stored = localStorage.getItem('color-scheme');
        if (stored === 'light' || stored === 'dark') return stored;
    } catch {
        // Ignore storage access errors
    }
    return getSystemScheme();
}

function applyScheme(storedValue: Scheme | null) {
    if (typeof document === 'undefined') return;
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
        meta.setAttribute('content', storedValue ?? 'light dark');
    }
    const resolved = storedValue ?? getSystemScheme();
    document.documentElement.classList.toggle('dark', resolved === 'dark');
}

export default function ThemeToggle({ showLabel = false }: { showLabel?: boolean }) {
    const [mounted, setMounted] = useState(false);
    const [effective, setEffective] = useState<Scheme>('light');

    useEffect(() => {
        setMounted(true);
        setEffective(getEffectiveScheme());

        const mql = window.matchMedia('(prefers-color-scheme: dark)');
        const onMediaChange = () => {
            try {
                const stored = localStorage.getItem('color-scheme');
                if (!stored) {
                    applyScheme(null);
                    setEffective(getSystemScheme());
                }
            } catch {
                // Ignore
            }
        };

        const onStorage = (e: StorageEvent) => {
            if (e.key === 'color-scheme') {
                const val = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null;
                applyScheme(val);
                setEffective(getEffectiveScheme());
            }
        };

        mql.addEventListener('change', onMediaChange);
        window.addEventListener('storage', onStorage);
        return () => {
            mql.removeEventListener('change', onMediaChange);
            window.removeEventListener('storage', onStorage);
        };
    }, []);

    const handleToggle = () => {
        const current = getEffectiveScheme();
        const target: Scheme = current === 'dark' ? 'light' : 'dark';
        const sys = getSystemScheme();

        try {
            if (target === sys) {
                localStorage.removeItem('color-scheme');
                applyScheme(null);
            } else {
                localStorage.setItem('color-scheme', target);
                applyScheme(target);
            }
        } catch {
            applyScheme(target);
        }
        setEffective(target);
    };

    const nextLabel = effective === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

    return (
        <button
            type="button"
            onClick={handleToggle}
            aria-label={mounted ? nextLabel : 'Toggle color theme'}
            title={mounted ? nextLabel : 'Toggle color theme'}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background/80 px-2.5 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors min-h-9 min-w-9 cursor-pointer"
        >
            {mounted && effective === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
            ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
            )}
            {showLabel && (
                <span>{mounted && effective === 'dark' ? 'Light mode' : 'Dark mode'}</span>
            )}
        </button>
    );
}
