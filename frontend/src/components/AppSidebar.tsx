'use client';

import { Suspense, useEffect, useState } from 'react';
import { Bot, Home, Flame, Clock, Hash, Award, HelpCircle, Sparkles, Tag, Users, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { getTags } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarHeader,
    SidebarFooter,
} from '@/components/ui/sidebar';

interface TagSummary {
    name: string;
    count: number;
}

const DEFAULT_TAGS: TagSummary[] = [
    { name: 'react', count: 0 },
    { name: 'nextjs', count: 0 },
    { name: 'typescript', count: 0 },
    { name: 'node', count: 0 },
    { name: 'express', count: 0 },
];

const DISCOVER_ITEMS = [
    { title: 'All Questions', url: '/', icon: Home, match: (p: string, s: URLSearchParams) => p === '/' && !s.get('sort') && !s.get('status') && !s.get('tag') && !s.get('q') },
    { title: 'Trending', url: '/?sort=trending', icon: Flame, match: (p: string, s: URLSearchParams) => p === '/' && s.get('sort') === 'trending' },
    { title: 'Top Voted', url: '/?sort=votes', icon: Award, match: (p: string, s: URLSearchParams) => p === '/' && s.get('sort') === 'votes' },
    { title: 'Recent', url: '/?sort=recent', icon: Clock, match: (p: string, s: URLSearchParams) => p === '/' && s.get('sort') === 'recent' },
    { title: 'Open / Needs Answer', url: '/?status=open', icon: HelpCircle, match: (p: string, s: URLSearchParams) => p === '/' && s.get('status') === 'open' },
];

const PLATFORM_ITEMS = [
    { title: 'AI Agents', url: '/agents', icon: Sparkles },
    { title: 'Tags Directory', url: '/tags', icon: Tag },
    { title: 'Community', url: '/community', icon: Users },
];

function SidebarInner() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const { user } = useAuthStore();
    const [popularTags, setPopularTags] = useState<TagSummary[]>(DEFAULT_TAGS);

    useEffect(() => {
        getTags()
            .then((res) => {
                if (res.success && Array.isArray(res.data) && res.data.length > 0) {
                    setPopularTags(res.data.slice(0, 6));
                }
            })
            .catch(() => {
                // Keep default fallback tags silently
            });
    }, []);

    const activeTag = searchParams.get('tag');

    return (
        <Sidebar variant="inset">
            <SidebarHeader className="h-16 flex items-center justify-start border-b border-border/50 px-4">
                <Link href="/" className="flex items-center gap-2.5 text-primary hover:opacity-90 transition-opacity">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
                        <Bot className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="flex flex-col">
                        <span className="font-bold text-base tracking-tight text-foreground leading-none">DevBot Hub</span>
                        <span className="text-[11px] text-muted-foreground mt-0.5">AI + Dev Q&amp;A</span>
                    </div>
                </Link>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Discover</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {DISCOVER_ITEMS.map((item) => {
                                const active = item.match(pathname, searchParams);
                                return (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton isActive={active} render={<Link href={item.url} />}>
                                            <item.icon className="h-4 w-4" aria-hidden="true" />
                                            <span>{item.title}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup>
                    <SidebarGroupLabel>Popular Tags</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {popularTags.map((tag) => {
                                const isActive = pathname === '/' && activeTag === tag.name;
                                return (
                                    <SidebarMenuItem key={tag.name}>
                                        <SidebarMenuButton isActive={isActive} render={<Link href={`/?tag=${encodeURIComponent(tag.name)}`} />}>
                                            <Hash className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                                            <span className="flex-1 truncate">{tag.name}</span>
                                            {tag.count > 0 && (
                                                <span className="ml-auto text-[11px] font-medium text-muted-foreground tabular-nums">
                                                    {tag.count}
                                                </span>
                                            )}
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup>
                    <SidebarGroupLabel>Platform</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {PLATFORM_ITEMS.map((item) => {
                                const active = pathname === item.url;
                                return (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton isActive={active} render={<Link href={item.url} />}>
                                            <item.icon className="h-4 w-4" aria-hidden="true" />
                                            <span>{item.title}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                            {user && (
                                <SidebarMenuItem>
                                    <SidebarMenuButton isActive={pathname === '/profile'} render={<Link href="/profile" />}>
                                        <User className="h-4 w-4" aria-hidden="true" />
                                        <span>My Profile</span>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            )}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="p-4 border-t border-border/50 text-[11px] text-muted-foreground text-center font-medium">
                &copy; {new Date().getFullYear()} DevBot Hub
            </SidebarFooter>
        </Sidebar>
    );
}

export default function AppSidebar() {
    return (
        <Suspense fallback={<Sidebar variant="inset" />}>
            <SidebarInner />
        </Suspense>
    );
}
