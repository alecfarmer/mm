"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { TeamSeason } from "@/lib/types";

interface FinalFourCardsProps {
  teams: TeamSeason[];
}

export function FinalFourCards({ teams }: FinalFourCardsProps) {
  if (teams.length === 0) return null;

  return (
    <div>
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Final Four
      </h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {teams.map((ts, i) => {
          const team = ts.team;
          const color = team?.color ?? "#666";
          return (
            <motion.div
              key={ts.team_id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i, duration: 0.4 }}
              className="glass-card relative overflow-hidden p-4"
            >
              <div
                className="absolute inset-0 opacity-5"
                style={{
                  background: `linear-gradient(135deg, ${color}, transparent)`,
                }}
              />
              <div className="relative flex flex-col items-center gap-2">
                {team?.logo_url && (
                  <Image
                    src={team.logo_url}
                    alt={team.name}
                    width={40}
                    height={40}
                    className="object-contain"
                    unoptimized
                  />
                )}
                <span className="text-center text-sm font-semibold">
                  {team?.name ?? "TBD"}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">
                    #{ts.seed}
                  </span>
                  <span>{ts.region}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
