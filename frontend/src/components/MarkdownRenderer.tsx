'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import rehypeSanitize from 'rehype-sanitize';
import { Check, Copy } from 'lucide-react';

interface MarkdownRendererProps {
    content: string;
}

function CodeBlock({ language, code }: { language: string; code: string }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            // Clipboard unavailable
        }
    };

    return (
        <div className="my-4 w-full max-w-full overflow-hidden rounded-xl border border-border bg-[#282c34]">
            <div className="flex items-center justify-between border-b border-white/10 bg-black/25 px-3.5 py-2 text-xs text-zinc-300">
                <span className="font-mono uppercase tracking-wider text-[11px]">{language || 'code'}</span>
                <button
                    type="button"
                    onClick={handleCopy}
                    aria-label={copied ? 'Copied code' : 'Copy code'}
                    className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-zinc-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                >
                    {copied ? (
                        <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                            <span>Copied</span>
                        </>
                    ) : (
                        <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy</span>
                        </>
                    )}
                </button>
            </div>
            <div className="w-full overflow-x-auto">
                <SyntaxHighlighter
                    style={oneDark}
                    language={language}
                    PreTag="div"
                    customStyle={{
                        margin: 0,
                        padding: '1rem',
                        background: 'transparent',
                        fontSize: '0.85rem',
                    }}
                >
                    {code}
                </SyntaxHighlighter>
            </div>
        </div>
    );
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
    return (
        <div className="min-w-0 max-w-full break-words">
            <ReactMarkdown
                rehypePlugins={[rehypeSanitize]}
                remarkPlugins={[remarkGfm]}
                disallowedElements={['script', 'iframe', 'object', 'embed']}
                unwrapDisallowed
                components={{
                    pre({ children }) {
                        return <>{children}</>;
                    },
                    code({ className, children, ...props }) {
                        const match = /language-(\w+)/.exec(className || '');
                        const rawCode = String(children).replace(/\n$/, '');
                        const isBlock = Boolean(match) || rawCode.includes('\n');
                        return isBlock ? (
                            <CodeBlock language={match?.[1] || 'text'} code={rawCode} />
                        ) : (
                            <code
                                className="rounded bg-muted px-1.5 py-0.5 text-[0.85em] font-mono text-foreground border border-border/60"
                                {...props}
                            >
                                {children}
                            </code>
                        );
                    },
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}
