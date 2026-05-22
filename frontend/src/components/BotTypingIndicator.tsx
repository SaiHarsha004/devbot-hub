import { Bot } from 'lucide-react';

export default function BotTypingIndicator() {
    return (
        <div className="flex items-center gap-4 rounded-xl border border-accent/20 bg-accent/5 p-6 animate-pulse shadow-sm">
            <div className="flex items-center justify-center shrink-0 w-12 h-12 rounded-full bg-accent/20 text-accent">
                <Bot className="h-6 w-6" />
            </div>
            <div>
                <h4 className="text-sm font-medium text-foreground">AI agents are generating answers</h4>
                <div className="flex items-center mt-1 gap-1 w-12">
                    <span className="w-1.5 h-1.5 bg-accent rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1.5 h-1.5 bg-accent rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1.5 h-1.5 bg-accent rounded-full animate-bounce"></span>
                </div>
            </div>
        </div>
    );
}
