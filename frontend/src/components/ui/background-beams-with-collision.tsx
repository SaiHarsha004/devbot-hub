"use client";
import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type CollisionPoint = { x: number; y: number; timestamp: number };

export const BackgroundBeamsWithCollision = ({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const parentRef = useRef<HTMLDivElement>(null);
  const [beams] = useState(() =>
    Array.from({ length: 10 }).map((_, i) => ({
      initialX: 10 + i * 90,
      translateX: 10 + i * 90,
      duration: 8 + Math.random() * 8,
      delay: Math.random() * 4,
      repeatDelay: Math.random() * 4,
      className: i % 3 === 0 ? "h-6" : i % 3 === 1 ? "h-10" : "h-14",
    }))
  );
  const [collisions, setCollisions] = useState<CollisionPoint[]>([]);

  useEffect(() => {
    // Clean up old collision flashes
    const interval = setInterval(() => {
      setCollisions((prev) =>
        prev.filter((c) => Date.now() - c.timestamp < 1000)
      );
    }, 300);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      ref={parentRef}
      className={cn(
        "relative flex items-center w-full justify-center overflow-hidden",
        "bg-gradient-to-b from-background to-background/80",
        className
      )}
    >
      {beams.map((beam, i) => (
        <BeamComponent
          key={i}
          {...beam}
          parentRef={parentRef}
          containerRef={containerRef}
          onCollide={(x, y) =>
            setCollisions((prev) => [...prev, { x, y, timestamp: Date.now() }])
          }
        />
      ))}

      {/* Collision sparks */}
      {collisions.map((c, i) => (
        <div
          key={i}
          style={{ left: c.x, top: c.y }}
          className="absolute pointer-events-none"
        >
          <span className="absolute -translate-x-1/2 -translate-y-1/2 block h-1 w-1 rounded-full bg-primary opacity-0 animate-ping" />
        </div>
      ))}

      <div ref={containerRef} className="relative z-10 w-full">
        {children}
      </div>
    </div>
  );
};

function BeamComponent({
  initialX: _initialX,
  translateX,
  duration,
  delay,
  repeatDelay: _repeatDelay,
  className,
  parentRef,
  containerRef,
  onCollide,
}: {
  initialX: number;
  translateX: number;
  duration: number;
  delay: number;
  repeatDelay: number;
  className?: string;
  parentRef: React.RefObject<HTMLDivElement | null>;
  containerRef: React.RefObject<HTMLDivElement | null>;
  onCollide: (x: number, y: number) => void;
}) {
  const beamRef = useRef<HTMLDivElement>(null);
  const collisionDetected = useRef(false);

  const checkCollision = () => {
    if (!beamRef.current || !containerRef.current || !parentRef.current) return;

    const beamRect = beamRef.current.getBoundingClientRect();
    const containerRect = containerRef.current.getBoundingClientRect();
    const parentRect = parentRef.current.getBoundingClientRect();

    if (beamRect.bottom >= containerRect.top) {
      if (!collisionDetected.current) {
        collisionDetected.current = true;
        const relX = beamRect.left - parentRect.left + beamRect.width / 2;
        const relY = containerRect.top - parentRect.top;
        onCollide(relX, relY);
      }
    } else {
      collisionDetected.current = false;
    }
  };

  useEffect(() => {
    const id = setInterval(checkCollision, 50);
    return () => clearInterval(id);
  });

  return (
    <div
      ref={beamRef}
      style={{
        left: `${translateX}px`,
        animationDuration: `${duration}s`,
        animationDelay: `${delay}s`,
      }}
      className={cn(
        "absolute top-0 w-px bg-gradient-to-b from-transparent via-primary to-transparent opacity-60",
        "animate-beam",
        className
      )}
    />
  );
}
