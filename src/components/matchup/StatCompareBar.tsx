"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StatCompareBarProps {
  label: string;
  valueA: number;
  valueB: number;
  format?: (v: number) => string;
  higherIsBetter?: boolean;
}

export function StatCompareBar({
  label,
  valueA,
  valueB,
  format = (v) => v.toFixed(1),
  higherIsBetter = true,
}: StatCompareBarProps) {
  const total = Math.abs(valueA) + Math.abs(valueB) || 1;
  const pctA = (Math.abs(valueA) / total) * 100;

  const aIsBetter = higherIsBetter ? valueA > valueB : valueA < valueB;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span
          className={cn(
            "font-mono",
            aIsBetter ? "font-semibold text-primary" : "text-muted-foreground"
          )}
        >
          {format(valueA)}
        </span>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <span
          className={cn(
            "font-mono",
            !aIsBetter ? "font-semibold text-primary" : "text-muted-foreground"
          )}
        >
          {format(valueB)}
        </span>
      </div>
      <div className="flex h-2 overflow-hidden rounded-full bg-muted">
        <motion.div
          initial={{ width: "50%" }}
          animate={{ width: `${pctA}%` }}
          transition={{ duration: 0.6 }}
          className={cn(
            "rounded-l-full",
            aIsBetter ? "bg-primary" : "bg-muted-foreground/40"
          )}
        />
        <motion.div
          initial={{ width: "50%" }}
          animate={{ width: `${100 - pctA}%` }}
          transition={{ duration: 0.6 }}
          className={cn(
            "rounded-r-full",
            !aIsBetter ? "bg-primary" : "bg-muted-foreground/40"
          )}
        />
      </div>
    </div>
  );
}
