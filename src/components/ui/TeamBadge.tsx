"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

interface TeamBadgeProps {
  name: string;
  seed?: number | null;
  logoUrl?: string;
  color?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function TeamBadge({
  name,
  seed,
  logoUrl,
  color,
  size = "md",
  className,
}: TeamBadgeProps) {
  const sizeClasses = {
    sm: "h-6 gap-1.5 text-xs",
    md: "h-8 gap-2 text-sm",
    lg: "h-12 gap-3 text-base",
  };

  const logoSizes = {
    sm: 16,
    md: 24,
    lg: 36,
  };

  return (
    <div className={cn("flex items-center", sizeClasses[size], className)}>
      {seed != null && (
        <span className="flex h-5 w-5 items-center justify-center rounded bg-muted text-[10px] font-bold text-muted-foreground">
          {seed}
        </span>
      )}
      {logoUrl && (
        <Image
          src={logoUrl}
          alt={name}
          width={logoSizes[size]}
          height={logoSizes[size]}
          className="object-contain"
          unoptimized
        />
      )}
      <span
        className="truncate font-medium"
        style={color ? { color } : undefined}
      >
        {name}
      </span>
    </div>
  );
}
