'use client';

import { Bot, Home, Flame, Clock, Hash } from "lucide-react"
import Link from 'next/link';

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
} from "@/components/ui/sidebar"

const navItems = [
  { title: "Home", url: "/", icon: Home },
  { title: "Trending", url: "/?sort=trending", icon: Flame },
  { title: "Recent", url: "/?sort=recent", icon: Clock },
];

const tagItems = [
  { title: "React", url: "/?tag=react", icon: Hash },
  { title: "Node.js", url: "/?tag=node", icon: Hash },
  { title: "Next.js", url: "/?tag=next", icon: Hash },
  { title: "TypeScript", url: "/?tag=typescript", icon: Hash },
];

export default function AppSidebar() {
  return (
    <Sidebar variant="inset">
      <SidebarHeader className="h-16 flex items-center justify-center border-b border-border/40 px-6">
        <Link href="/" className="flex items-center gap-2 text-primary hover:opacity-80 transition-opacity">
            <Bot className="h-7 w-7" />
            <span className="font-bold text-xl tracking-tight text-foreground">DevBot Hub</span>
        </Link>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Discover</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton render={<Link href={item.url} />}>
                    <item.icon className="mr-2 h-4 w-4" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="mt-4">Popular Tags</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {tagItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton render={<Link href={item.url} />}>
                    <item.icon className="mr-2 h-4 w-4 text-muted-foreground" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-border/40 text-[10px] text-muted-foreground text-center uppercase tracking-wider font-semibold">
        &copy; {new Date().getFullYear()} DevBot Hub
      </SidebarFooter>
    </Sidebar>
  )
}
