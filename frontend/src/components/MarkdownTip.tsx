import { Info } from 'lucide-react';

export default function MarkdownTip() {
    return (
        <div className="mt-2 rounded-md border border-accent/20 bg-accent/5 p-4 flex gap-3 text-sm text-muted-foreground">
            <Info className="h-5 w-5 text-accent shrink-0" />
            <div className="space-y-2">
                <p className="font-medium text-foreground">You can use Markdown formatting for code blocks, lists, and links.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                    <div>
                        <p className="text-xs mb-1 font-medium text-muted-foreground">Code blocks:</p>
                        <pre className="text-xs bg-background p-2 rounded border border-border overflow-x-auto text-primary-foreground">
                            ```js<br/>
                            const example = true;<br/>
                            ```
                        </pre>
                    </div>
                    <div>
                        <p className="text-xs mb-1 font-medium text-muted-foreground">Inline styles:</p>
                        <div className="text-xs bg-background p-2 rounded border border-border">
                            **bold text**<br/>
                            *italic text*<br/>
                            `inline code`
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
