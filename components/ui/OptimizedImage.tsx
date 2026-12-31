"use client";

import React, { useState } from "react";
import Image, { type ImageProps } from "next/image";
import { Utensils } from "lucide-react";
import { cn } from "@/lib/utils";
import { ImageSkeleton } from "@/components/ui/Skeleton";

interface OptimizedImageProps extends Omit<ImageProps, "onLoad"> {
  containerClassName?: string;
  /** Shown instead of the plain mark when the photo does not load. */
  fallback?: React.ReactNode;
}

export function OptimizedImage({
  containerClassName = "",
  className = "",
  alt,
  fallback,
  ...props
}: OptimizedImageProps) {
  // A photo the page opens with shows by itself, without waiting for the page's code
  const [isLoaded, setIsLoaded] = useState(Boolean(props.priority));
  const [hasError, setHasError] = useState(false);

  return (
    <div className={cn("relative overflow-hidden", containerClassName)}>
      {/* Skeleton shown while loading */}
      {!isLoaded && !hasError && (
        <ImageSkeleton className="absolute inset-0 z-10" />
      )}

      {/* The photo is missing or did not arrive */}
      {hasError &&
        (fallback ?? (
          <div
            aria-hidden="true"
            className="absolute inset-0 z-10 flex items-center justify-center bg-linear-to-br from-neutral-800 to-neutral-950"
          >
            <Utensils className="h-10 max-h-2/5 w-10 text-gold-500/80" strokeWidth={1.5} />
          </div>
        ))}

      {/* Actual image with fade-in */}
      <Image
        alt={alt}
        className={cn(
          "transition-opacity duration-700 ease-out",
          isLoaded ? "opacity-100" : "opacity-0",
          className,
        )}
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        {...(!props.priority && { loading: "lazy" })}
        {...props}
      />
    </div>
  );
}
