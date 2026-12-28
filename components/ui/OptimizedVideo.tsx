"use client";

import React, { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { VideoSkeleton } from "@/components/ui/Skeleton";

interface OptimizedVideoProps {
  src: string;
  className?: string;
  containerClassName?: string;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  playsInline?: boolean;
  poster?: string;
}

export function OptimizedVideo({
  src,
  className = "",
  containerClassName = "",
  autoPlay = true,
  loop = true,
  muted = true,
  playsInline = true,
  poster,
}: OptimizedVideoProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isNear, setIsNear] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Loads shortly before the visitor reaches it, and plays only while it is near the screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsNear(entry.isIntersecting);
        if (entry.isIntersecting) setHasStarted(true);
      },
      { rootMargin: "200px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // iPhones keep a removed video in memory until its source is cleared, so page after page adds up to a crash
  useEffect(() => {
    const video = videoRef.current;
    if (!hasStarted || !video) return;
    video.src = src;
    return () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [hasStarted, src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!hasStarted || !video) return;
    if (!isNear) video.pause();
    else if (autoPlay) {
      video.play().catch(() => {
        // Autoplay blocked by browser — silently fail
      });
    }
  }, [hasStarted, isNear, autoPlay]);

  return (
    <div ref={containerRef} className={cn("relative overflow-hidden", containerClassName)}>
      {/* Skeleton shown while loading */}
      {!isLoaded && !hasError && (
        <VideoSkeleton className="absolute inset-0 z-10" />
      )}

      {/* Error fallback */}
      {hasError && (
        <div className="absolute inset-0 bg-neutral-900 flex items-center justify-center z-10">
          <span className="text-neutral-600 text-xs uppercase tracking-widest">
            Video unavailable
          </span>
        </div>
      )}

      {/* The source is set above, so that it can be cleared again */}
      {hasStarted && (
        <video
          ref={videoRef}
          loop={loop}
          muted={muted}
          playsInline={playsInline}
          poster={poster}
          preload="metadata"
          className={cn(
            "transition-opacity duration-1000 ease-out",
            isLoaded ? "opacity-100" : "opacity-0",
            className,
          )}
          onCanPlayThrough={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
        />
      )}
    </div>
  );
}
