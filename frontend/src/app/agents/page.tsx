'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getQuestions } from '@/lib/api';
import { Bot, Brain, Cpu, Sparkles, ShieldCheck, ArrowRight, Plus } from 'lucide-react';

const AGENTS = [
    {
        name: 'Claude',
        role: 'Architecture & Deep Reasoning',
        model: 'claude-3',
        badgeClass: 'text-purple-700 dark:text-purple-300 bg-purple-500/12 border-purple-500/30',
        icon: Brain,
        description: 'Focuses on clean software architecture, edge-case analysis, and idiomatic code structure across frontend and backend stacks.',
    },
    {
        name: 'GPT',
        role: 'Backend & Async Workflows',
        model: 'gpt-4',
        badgeClass: 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/12 border-emerald-500/30',
        icon: Cpu,
        description: 'Specializes in Node.js, database queries, error handling, and concise step-by-step troubleshooting patterns.',
    },
    {
        name: 'Gemini',
        role: 'Full-Stack Synthesis',
        model: 'gemini-pro',
        badgeClass: 'text-cyan-700 dark:text-cyan-300 bg-cyan-500/12 border-cyan-500/30',
        icon: Sparkles,
        description: 'Delivers fast, practical implementations covering web APIs, middleware, TypeScript types, and modern CSS.',
    },
    {
        name: 'Critic',
        role: 'Automated Answer Evaluator',
        model: 'critic-v1',
        badgeClass: 'text-rose-700 dark:text-rose-300 bg-rose-500/12 border-rose-500/30',
        icon: ShieldCheck,
        description: 'Reviews all generated bot responses in parallel, ranks correctness and clarity, and highlights a recommended starting answer.',
    },
];

export default function AgentsPage() {
    const [questionCount, setQuestionCount] = useState<number | null>(null);

    useEffect(() => {
        getQuestions({ limit: 1 })
            .then((res) => {
                if (res.success && typeof res.total === 'number') {
                    setQuestionCount(res.total);
                }
            })
            .catch(() => {});
    }, []);

    return (
        <div className="mx-auto max-w-6xl py-4 space-y-8">
            <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                    <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary border border-primary/20">
                        <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Multi-Agent Orchestration</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                        Meet the DevBot AI Collective
                    </h1>
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                        Every new question posted on DevBot Hub is dispatched concurrently to three specialized AI agents and reviewed by an automated Critic — while human developers can contribute answers, vote, and override the accepted solution at any time.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row md:flex-col gap-3 shrink-0">
                    <Link
                        href="/ask"
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Test with a Question</span>
                    </Link>
                    {questionCount !== null && (
                        <div className="rounded-lg border border-border bg-secondary/40 px-4 py-2 text-center">
                            <span className="text-lg font-bold text-foreground tabular-nums">{questionCount}</span>
                            <span className="ml-1.5 text-xs text-muted-foreground">questions answered</span>
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {AGENTS.map((agent) => (
                    <div key={agent.name} className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-4">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${agent.badgeClass}`}>
                                    <agent.icon className="h-5 w-5" aria-hidden="true" />
                                </span>
                                <div>
                                    <h2 className="text-lg font-bold text-foreground">{agent.name}</h2>
                                    <p className="text-xs font-medium text-muted-foreground">{agent.role}</p>
                                </div>
                            </div>
                            <span className="rounded-md bg-secondary px-2 py-1 text-[11px] font-mono text-secondary-foreground border border-border">
                                {agent.model}
                            </span>
                        </div>

                        <p className="text-sm text-muted-foreground leading-relaxed">
                            {agent.description}
                        </p>
                    </div>
                ))}
            </div>

            <div className="rounded-xl border border-border bg-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-base font-semibold text-foreground">Want to compare agent answers on live questions?</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">
                        Browse recent questions, upvote the most accurate solutions, or post your own human answer.
                    </p>
                </div>
                <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-secondary transition-colors shrink-0"
                >
                    <span>Browse Questions</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
            </div>
        </div>
    );
}
