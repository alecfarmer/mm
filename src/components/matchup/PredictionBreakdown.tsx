"use client";

import { motion } from "framer-motion";
import { PredictionFactor } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PredictionBreakdownProps {
  factors: PredictionFactor[];
  teamAId: string;
  teamAName: string;
  teamBName: string;
}

export function PredictionBreakdown({
  factors,
  teamAId,
  teamAName,
  teamBName,
}: PredictionBreakdownProps) {
  return (
    <div className="space-y-3">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Prediction Factors
      </h4>
      {factors.map((f, i) => {
        const favorsA = f.favoredTeamId === teamAId;
        const barWidth = Math.max(10, f.value * 100);

        return (
          <motion.div
            key={f.name}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05 * i }}
            className="space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium">{f.name}</span>
              <span className="text-[10px] text-muted-foreground">
                {(f.weight * 100).toFixed(0)}% weight
              </span>
            </div>
            <div className="relative flex h-5 items-center">
              {/* Center line */}
              <div className="absolute left-1/2 top-0 h-full w-px bg-border" />

              {/* Bar */}
              <div className="flex h-full w-full items-center">
                {favorsA ? (
                  <div className="ml-auto flex h-full items-center" style={{ width: "50%" }}>
                    <div className="ml-auto flex items-center">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${barWidth}%` }}
                        transition={{ duration: 0.5, delay: 0.05 * i }}
                        className="h-3 rounded-l bg-primary"
                        style={{ minWidth: 4 }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full items-center" style={{ width: "50%", marginLeft: "50%" }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${barWidth}%` }}
                      transition={{ duration: 0.5, delay: 0.05 * i }}
                      className="h-3 rounded-r bg-primary"
                      style={{ minWidth: 4 }}
                    />
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span className={cn(favorsA && "text-primary font-medium")}>
                {teamAName}
              </span>
              <span className={cn(!favorsA && "text-primary font-medium")}>
                {teamBName}
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground">{f.description}</p>
          </motion.div>
        );
      })}
    </div>
  );
}
