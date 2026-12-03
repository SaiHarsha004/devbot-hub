import { Info } from 'lucide-react';

export default function MarkdownTip() {
    return (
        <div className="mt-2 rounded-lg border border-border bg-secondary/40 p-4 flex gap-3 text-sm text-muted-foreground">
            <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-2 flex-1 min-w-0">
                <p className="font-medium text-foreground">Markdown formatting is supported for code blocks, lists, and links.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    <div>
                        <p className="text-xs mb-1 font-medium text-muted-foreground">Code blocks:</p>
                        <pre className="text-xs font-mono bg-card text-foreground p-2.5 rounded-md border border-border overflow-x-auto leading-relaxed">
                            {`\`\`\`js\nconst example = true;\n\`\`\``}
                        </pre>
                    </div>
                    <div>
                        <p className="text-xs mb-1 font-medium text-muted-foreground">Inline styles:</p>
                        <div className="text-xs font-mono bg-card text-foreground p-2.5 rounded-md border border-border leading-relaxed">
                            **bold text**<br />
                            *italic text*<br />
                            `inline code`
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
