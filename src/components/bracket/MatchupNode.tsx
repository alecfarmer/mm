"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { TeamSeason } from "@/lib/types";

interface MatchupNodeProps {
  teamA: TeamSeason;
  teamB: TeamSeason;
  winnerId: string;
  confidence: number;
  onClick?: () => void;
  compact?: boolean;
}

function TeamRow({
  team,
  isWinner,
  compact,
  confidence,
}: {
  team: TeamSeason;
  isWinner: boolean;
  compact?: boolean;
  confidence?: number;
}) {
  const t = team.team;
  return (
    <div
      className={cn(
        "flex items-center gap-1.5 px-2 py-1 transition-colors",
        isWinner
          ? "bg-primary/10 font-semibold text-foreground"
          : "text-muted-foreground"
      )}
    >
      <span className="w-4 text-center text-[10px] font-bold text-muted-foreground">
        {team.seed}
      </span>
      {!compact && t?.logo_url && (
        <Image
          src={t.logo_url}
          alt=""
          width={14}
          height={14}
          className="object-contain"
          unoptimized
        />
      )}
      <span className="flex-1 truncate text-xs">
        {compact ? t?.abbreviation ?? t?.name?.slice(0, 6) : t?.name ?? "TBD"}
      </span>
      {isWinner && confidence != null && (
        <span className="text-[10px] font-medium text-primary">
          {(confidence * 100).toFixed(0)}%
        </span>
      )}
    </div>
  );
}

export function MatchupNode({
  teamA,
  teamB,
  winnerId,
  confidence,
  onClick,
  compact,
}: MatchupNodeProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      onClick={onClick}
      className={cn(
        "cursor-pointer overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/50",
        compact ? "w-36" : "w-48"
      )}
    >
      <TeamRow
        team={teamA}
        isWinner={teamA.team_id === winnerId}
        compact={compact}
        confidence={teamA.team_id === winnerId ? confidence : undefined}
      />
      <div className="h-px bg-border" />
      <TeamRow
        team={teamB}
        isWinner={teamB.team_id === winnerId}
        compact={compact}
        confidence={teamB.team_id === winnerId ? confidence : undefined}
      />
    </motion.div>
  );
}
