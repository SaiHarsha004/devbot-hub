import { memo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const QuestionCardSkeleton = memo(function QuestionCardSkeleton() {
    return (
        <div className="group rounded-lg border border-border bg-card p-4 sm:p-5 shadow-sm overflow-hidden">
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                
                {/* Right Column: Content (Top on Mobile) */}
                <div className="flex-1 space-y-3 order-1 sm:order-2 min-w-0">
                    <Skeleton className="h-6 w-3/4" />
                    
                    <div className="space-y-1.5 mt-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-y-3 pt-3">
                        <div className="flex flex-wrap gap-2">
                            <Skeleton className="h-5 w-16 rounded-md" />
                            <Skeleton className="h-5 w-20 rounded-md" />
                            <Skeleton className="h-5 w-14 rounded-md" />
                        </div>

                        <div className="hidden sm:flex items-center gap-1.5">
                            <Skeleton className="h-5 w-5 rounded-full" />
                            <Skeleton className="h-4 w-24" />
                        </div>
                    </div>
                </div>

                {/* Left Column: Stats (Bottom on Mobile) */}
                <div className="flex flex-row sm:flex-col items-center sm:items-center justify-between sm:justify-start gap-4 sm:gap-4 shrink-0 sm:w-16 order-2 sm:order-1 pt-3 border-t border-border/50 sm:pt-0 sm:border-t-0">
                    <div className="flex items-center sm:flex-col gap-2">
                        <Skeleton className="h-6 w-6" />
                        <Skeleton className="h-5 w-4" />
                        <Skeleton className="h-6 w-6" />
                    </div>
                    
                    <div className="flex flex-row sm:flex-col items-center gap-1.5 sm:gap-1 mt-2">
                        <Skeleton className="h-4 w-6" />
                        <Skeleton className="h-3 w-10 mt-1" />
                    </div>
                </div>

            </div>
        </div>
    );
});

export default QuestionCardSkeleton;
