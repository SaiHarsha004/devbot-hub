'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Bot, LogOut, UserCircle, Menu, X } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Menu as AceternityMenu, MenuItem, HoveredLink } from '@/components/ui/navbar-menu';
import { InteractiveHoverButton } from '@/components/ui/interactive-hover-button';

export default function Navbar() {
    const { user, logout } = useAuthStore();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [active, setActive] = useState<string | null>(null);

    const handleLogout = () => {
        logout();
        setIsMobileMenuOpen(false);
    };

    return (
        <nav className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
            <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-16 items-center justify-between">
                    <div className="flex items-center gap-2">
                        <SidebarTrigger className="-ml-2 mr-2 hidden md:flex" />
                        <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-2 hover:opacity-90 transition-opacity">
                            <Bot className="h-8 w-8 text-primary" />
                            <span className="text-xl font-bold tracking-tight text-foreground hidden sm:block">
                                DevBot Hub
                            </span>
                        </Link>
                    </div>

                    {/* Center Desktop Navigation */}
                    <div className="hidden md:flex flex-1 justify-center z-50 mt-2">
                        <AceternityMenu setActive={setActive}>
                            <MenuItem setActive={setActive} active={active} item="Community">
                                <div className="flex flex-col space-y-4 text-sm p-4 w-40">
                                    <HoveredLink href="#">Guidelines</HoveredLink>
                                    <HoveredLink href="#">About Us</HoveredLink>
                                    <HoveredLink href="#">Blog</HoveredLink>
                                </div>
                            </MenuItem>
                            <MenuItem setActive={setActive} active={active} item="AI Agents">
                                <div className="flex flex-col space-y-4 text-sm p-4 w-40">
                                    <HoveredLink href="#">Gemini Pro</HoveredLink>
                                    <HoveredLink href="#">Claude 3.5 Sonnet</HoveredLink>
                                </div>
                            </MenuItem>
                        </AceternityMenu>
                    </div>

                    {/* Desktop Actions */}
                    <div className="hidden md:flex items-center gap-4">
                        {user && (
                            <div onClick={() => { window.location.href = '/ask' }} className="cursor-pointer">
                                <InteractiveHoverButton className="h-9 px-4 py-2 text-xs">
                                    Ask Question
                                </InteractiveHoverButton>
                            </div>
                        )}
                        
                        <div className="flex items-center gap-4 border-l border-border pl-4 ml-2">
                            {user ? (
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2">
                                        {user.avatar ? (
                                            <Image src={user.avatar} alt="Avatar" width={32} height={32} className="h-8 w-8 rounded-full border border-border object-cover" />
                                        ) : (
                                            <UserCircle className="h-8 w-8 text-muted-foreground" />
                                        )}
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium leading-none">{user.username}</span>
                                            <span className="text-xs text-muted-foreground">{user.reputation} rep</span>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={logout}
                                        className="text-muted-foreground hover:text-destructive transition-colors ml-2"
                                        title="Logout"
                                    >
                                        <LogOut className="h-5 w-5" />
                                    </button>
                                </div>
                            ) : (
                                <div className="flex gap-2">
                                    <Link 
                                        href="/login"
                                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2"
                                    >
                                        Log in
                                    </Link>
                                    <Link 
                                        href="/register"
                                        className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80 h-9 px-4 py-2"
                                    >
                                        Sign up
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Mobile Menu Button & Sidebar Trigger */}
                    <div className="flex md:hidden items-center gap-2">
                        <SidebarTrigger className="mr-1" />
                        {user && (
                            <Link 
                                href="/ask" 
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-8 px-3 py-1 mr-2"
                            >
                                Ask
                            </Link>
                        )}
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-foreground focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary"
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        >
                            <span className="sr-only">Open main menu</span>
                            {isMobileMenuOpen ? (
                                <X className="block h-6 w-6" aria-hidden="true" />
                            ) : (
                                <Menu className="block h-6 w-6" aria-hidden="true" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu Panel */}
            {isMobileMenuOpen && (
                <div className="md:hidden border-t border-border bg-background">
                    <div className="space-y-1 px-4 pb-3 pt-2">
                        {user ? (
                            <div className="flex flex-col gap-4 py-3">
                                <div className="flex items-center gap-3 border-b border-border pb-3">
                                    {user.avatar ? (
                                        <Image src={user.avatar} alt="Avatar" width={40} height={40} className="h-10 w-10 rounded-full border border-border object-cover" />
                                    ) : (
                                        <UserCircle className="h-10 w-10 text-muted-foreground" />
                                    )}
                                    <div className="flex flex-col">
                                        <span className="font-medium leading-none text-foreground">{user.username}</span>
                                        <span className="mt-1 text-sm text-muted-foreground">{user.reputation} rep</span>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center w-full rounded-md px-3 py-2 text-base font-medium text-destructive hover:bg-destructive/10 transition-colors"
                                    >
                                        <LogOut className="mr-3 h-5 w-5" />
                                        Log out
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-2 py-3">
                                <Link
                                    href="/login"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="block rounded-md px-3 py-2 text-base font-medium text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href="/register"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="block rounded-md px-3 py-2 text-base font-medium bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
                                >
                                    Sign up
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}
