"use client";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";

export type HighlightCard = {
  id: string;
  href: string;
  title: string;
  excerpt: string;
  authorName: string;
  tags: string[];
  answerCount: number;
};

export const CardStack = ({
  items,
  offset = 8,
  scaleFactor = 0.04,
}: {
  items: HighlightCard[];
  offset?: number;
  scaleFactor?: number;
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [items.length]);

  useEffect(() => {
    if (items.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [items.length]);

  if (items.length === 0) return null;

  const ordered = items.map((_, i) => items[(activeIndex + i) % items.length]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % items.length);
  };

  return (
    <div className="w-full space-y-4">
      <div className="relative h-60 w-full pt-4">
        {ordered.map((card, index) => (
          <motion.div
            key={card.id}
            className="absolute inset-x-0 bg-card h-56 rounded-2xl p-5 shadow-lg border border-border flex flex-col justify-between"
            style={{
              transformOrigin: "top center",
              pointerEvents: index === 0 ? "auto" : "none",
            }}
            animate={{
              top: 16 - index * offset,
              scale: 1 - index * scaleFactor,
              zIndex: ordered.length - index,
              opacity: index > 2 ? 0 : 1 - index * 0.12,
            }}
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <Link
                  href={card.href}
                  className="font-semibold text-sm text-foreground hover:text-primary transition-colors line-clamp-2 flex items-start gap-1 group"
                >
                  <span>{card.title}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 mt-0.5 opacity-60 group-hover:opacity-100" aria-hidden="true" />
                </Link>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                {card.excerpt}
              </p>
            </div>

            <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary border border-primary/25">
                  {card.authorName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">{card.authorName}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{card.tags.slice(0, 2).join(" • ")}</p>
                </div>
              </div>
              <Link
                href={card.href}
                className="shrink-0 rounded-md bg-secondary px-2.5 py-1 text-[11px] font-semibold text-secondary-foreground hover:bg-primary/15 hover:text-primary transition-colors"
              >
                {card.answerCount} {card.answerCount === 1 ? "answer" : "answers"}
              </Link>
            </div>
          </motion.div>
        ))}
      </div>

      {items.length > 1 && (
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-medium text-muted-foreground tabular-nums">
            {activeIndex + 1} / {items.length}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous featured question"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next featured question"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
