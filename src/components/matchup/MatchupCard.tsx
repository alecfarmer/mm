"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Trophy, TrendingUp } from "lucide-react";
import { StatCompareBar } from "./StatCompareBar";
import { PredictionBreakdown } from "./PredictionBreakdown";
import { TeamSeason, Prediction, getRoundName } from "@/lib/types";

interface MatchupCardProps {
  teamA: TeamSeason;
  teamB: TeamSeason;
  prediction: Prediction;
  round: number;
  region: string;
}

export function MatchupCard({
  teamA,
  teamB,
  prediction,
  round,
  region,
}: MatchupCardProps) {
  const tA = teamA.team;
  const tB = teamB.team;
  const colorA = tA?.color ?? "#666";
  const colorB = tB?.color ?? "#666";
  const winnerId = prediction.winner.team_id;

  return (
    <div className="space-y-6">
      {/* Header with gradient */}
      <div
        className="relative overflow-hidden rounded-xl p-6"
        style={{
          background: `linear-gradient(135deg, ${colorA}20, transparent, ${colorB}20)`,
        }}
      >
        <div className="mb-2 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <span className="rounded bg-muted px-2 py-0.5 font-medium">
            {getRoundName(round)}
          </span>
          <span>&middot;</span>
          <span>{region}</span>
        </div>

        <div className="flex items-center justify-between">
          {/* Team A */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col items-center gap-2"
          >
            {tA?.logo_url && (
              <Image
                src={tA.logo_url}
                alt={tA.name}
                width={56}
                height={56}
                className="object-contain"
                unoptimized
              />
            )}
            <span className="text-center text-sm font-bold" style={{ color: colorA }}>
              {tA?.name ?? "TBD"}
            </span>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-bold">
                #{teamA.seed}
              </span>
              <span>
                {teamA.wins}-{teamA.losses}
              </span>
            </div>
            {winnerId === teamA.team_id && (
              <div className="flex items-center gap-1 text-xs font-medium text-primary">
                <Trophy className="h-3 w-3" />
                Winner
              </div>
            )}
          </motion.div>

          {/* VS */}
          <div className="flex flex-col items-center">
            <span className="text-lg font-bold text-muted-foreground">VS</span>
          </div>

          {/* Team B */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col items-center gap-2"
          >
            {tB?.logo_url && (
              <Image
                src={tB.logo_url}
                alt={tB.name}
                width={56}
                height={56}
                className="object-contain"
                unoptimized
              />
            )}
            <span className="text-center text-sm font-bold" style={{ color: colorB }}>
              {tB?.name ?? "TBD"}
            </span>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-bold">
                #{teamB.seed}
              </span>
              <span>
                {teamB.wins}-{teamB.losses}
              </span>
            </div>
            {winnerId === teamB.team_id && (
              <div className="flex items-center gap-1 text-xs font-medium text-primary">
                <Trophy className="h-3 w-3" />
                Winner
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Confidence */}
      <div className="flex items-center justify-center gap-3">
        <TrendingUp className="h-4 w-4 text-green-400" />
        <span className="text-sm font-medium">
          {(prediction.confidence * 100).toFixed(1)}% confidence
        </span>
        <div className="h-2.5 w-32 overflow-hidden rounded-full bg-muted">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${prediction.confidence * 100}%` }}
            transition={{ duration: 0.8 }}
            className="h-full rounded-full bg-green-400"
          />
        </div>
      </div>

      {/* Stat comparison */}
      <div className="glass-card space-y-4 p-4">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Head to Head
        </h4>
        <StatCompareBar
          label="Off. Efficiency"
          valueA={teamA.adj_offensive_efficiency}
          valueB={teamB.adj_offensive_efficiency}
        />
        <StatCompareBar
          label="Def. Efficiency"
          valueA={teamA.adj_defensive_efficiency}
          valueB={teamB.adj_defensive_efficiency}
          higherIsBetter={false}
        />
        <StatCompareBar
          label="Tempo"
          valueA={teamA.tempo}
          valueB={teamB.tempo}
        />
        <StatCompareBar
          label="Avg Margin"
          valueA={teamA.avg_margin}
          valueB={teamB.avg_margin}
          format={(v) => (v >= 0 ? `+${v.toFixed(1)}` : v.toFixed(1))}
        />
        <StatCompareBar
          label="SOS"
          valueA={teamA.strength_of_schedule}
          valueB={teamB.strength_of_schedule}
          format={(v) => v.toFixed(3)}
        />
        <StatCompareBar
          label="Recent Form"
          valueA={teamA.recent_form}
          valueB={teamB.recent_form}
          format={(v) => `${(v * 100).toFixed(0)}%`}
        />
      </div>

      {/* Prediction breakdown */}
      <div className="glass-card p-4">
        <PredictionBreakdown
          factors={prediction.factors}
          teamAId={teamA.team_id}
          teamAName={tA?.name ?? "Team A"}
          teamBName={tB?.name ?? "Team B"}
        />
      </div>
    </div>
  );
}
