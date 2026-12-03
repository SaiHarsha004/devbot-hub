'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Bot, LogOut, Menu, Plus, Sparkles, Tag, Users, X, MessageSquare } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { SidebarTrigger } from '@/components/ui/sidebar';
import ThemeToggle from '@/components/ThemeToggle';

const TOP_LINKS = [
    { href: '/', label: 'Questions', icon: MessageSquare },
    { href: '/tags', label: 'Tags', icon: Tag },
    { href: '/agents', label: 'AI Agents', icon: Sparkles },
    { href: '/community', label: 'Community', icon: Users },
];

export default function Navbar() {
    const { user, logout } = useAuthStore();
    const pathname = usePathname();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        setIsMobileMenuOpen(false);
    };

    const isActive = (href: string) => {
        if (href === '/') return pathname === '/' || pathname.startsWith('/questions');
        return pathname === href || pathname.startsWith(`${href}/`);
    };

    return (
        <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                {/* Left: Sidebar Trigger + Mobile Brand */}
                <div className="flex items-center gap-2 shrink-0">
                    <SidebarTrigger className="-ml-1" />
                    <Link
                        href="/"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-2 rounded-md px-1.5 py-1 hover:opacity-90 transition-opacity md:hidden"
                    >
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
                            <Bot className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <span className="text-lg font-bold tracking-tight text-foreground">
                            DevBot Hub
                        </span>
                    </Link>
                </div>

                {/* Center: Primary Navigation */}
                <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
                    {TOP_LINKS.map((item) => {
                        const active = isActive(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={active ? 'page' : undefined}
                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                                    active
                                        ? 'bg-primary/10 text-primary'
                                        : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                                }`}
                            >
                                <item.icon className="h-4 w-4" aria-hidden="true" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Right: Actions, Theme Toggle, Auth */}
                <div className="hidden md:flex items-center gap-2.5 shrink-0">
                    <ThemeToggle />

                    <Link
                        href="/ask"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors whitespace-nowrap"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Ask Question</span>
                    </Link>

                    <div className="flex items-center gap-2 border-l border-border pl-3 ml-1">
                        {user ? (
                            <>
                                <Link
                                    href="/profile"
                                    className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-secondary transition-colors"
                                    title="View your profile"
                                >
                                    {user.avatar ? (
                                        <Image
                                            src={user.avatar}
                                            alt={`${user.username} avatar`}
                                            width={30}
                                            height={30}
                                            className="h-7 w-7 rounded-full border border-border object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary border border-primary/20">
                                            {user.username.charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                    <div className="flex flex-col text-left">
                                        <span className="text-sm font-medium leading-none text-foreground max-w-[110px] truncate">
                                            {user.username}
                                        </span>
                                        <span className="mt-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
                                            {user.reputation ?? 0} rep
                                        </span>
                                    </div>
                                </Link>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    aria-label="Log out"
                                    title="Log out"
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors cursor-pointer"
                                >
                                    <LogOut className="h-4 w-4" aria-hidden="true" />
                                </button>
                            </>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link
                                    href="/login"
                                    className="inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors whitespace-nowrap"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href="/register"
                                    className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-secondary px-3.5 text-sm font-medium text-secondary-foreground hover:bg-secondary/80 transition-colors whitespace-nowrap"
                                >
                                    Sign up
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Mobile Right Actions */}
                <div className="flex md:hidden items-center gap-2">
                    <ThemeToggle />
                    <Link
                        href="/ask"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="inline-flex h-9 items-center gap-1 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Ask</span>
                    </Link>
                    <button
                        type="button"
                        aria-expanded={isMobileMenuOpen}
                        aria-controls="mobile-nav-panel"
                        aria-label={isMobileMenuOpen ? 'Close main menu' : 'Open main menu'}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
                        onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                    >
                        {isMobileMenuOpen ? (
                            <X className="h-5 w-5" aria-hidden="true" />
                        ) : (
                            <Menu className="h-5 w-5" aria-hidden="true" />
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile Menu Panel */}
            {isMobileMenuOpen && (
                <div id="mobile-nav-panel" className="md:hidden border-t border-border bg-background px-4 pb-4 pt-3 space-y-3">
                    <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
                        {TOP_LINKS.map((item) => {
                            const active = isActive(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                                        active
                                            ? 'bg-primary/10 text-primary'
                                            : 'bg-secondary/50 text-foreground hover:bg-secondary'
                                    }`}
                                >
                                    <item.icon className="h-4 w-4" aria-hidden="true" />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="border-t border-border pt-3">
                        {user ? (
                            <div className="flex items-center justify-between gap-3">
                                <Link
                                    href="/profile"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-secondary transition-colors flex-1 min-w-0"
                                >
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary border border-primary/20">
                                        {user.username.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="flex flex-col min-w-0">
                                        <span className="font-medium text-sm text-foreground truncate">{user.username}</span>
                                        <span className="text-xs text-muted-foreground">{user.reputation ?? 0} rep · View profile</span>
                                    </div>
                                </Link>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                                >
                                    <LogOut className="h-4 w-4" aria-hidden="true" />
                                    <span>Log out</span>
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-2">
                                <Link
                                    href="/login"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="flex items-center justify-center rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href="/register"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="flex items-center justify-center rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                                >
                                    Sign up
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
