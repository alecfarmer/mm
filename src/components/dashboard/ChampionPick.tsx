"use client";

import { motion } from "framer-motion";
import { Trophy, TrendingUp } from "lucide-react";
import Image from "next/image";
import { TeamSeason } from "@/lib/types";

interface ChampionPickProps {
  champion: TeamSeason | null;
  confidence?: number;
}

export function ChampionPick({ champion, confidence }: ChampionPickProps) {
  if (!champion) {
    return (
      <div className="glass-card flex flex-col items-center justify-center p-12 text-center">
        <Trophy className="mb-4 h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold text-muted-foreground">
          No Prediction Available
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Run the data ingestion first, then set tournament seeds.
        </p>
      </div>
    );
  }

  const team = champion.team;
  const teamColor = team?.color ?? "#f59e0b";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-card relative overflow-hidden p-8"
    >
      {/* Background gradient */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          background: `radial-gradient(ellipse at top right, ${teamColor}, transparent 70%)`,
        }}
      />

      <div className="relative flex flex-col items-center gap-6 sm:flex-row sm:items-start">
        {/* Team logo */}
        <div className="flex-shrink-0">
          <div
            className="flex h-24 w-24 items-center justify-center rounded-2xl sm:h-32 sm:w-32"
            style={{ backgroundColor: `${teamColor}15` }}
          >
            {team?.logo_url ? (
              <Image
                src={team.logo_url}
                alt={team.name}
                width={80}
                height={80}
                className="object-contain"
                unoptimized
              />
            ) : (
              <Trophy className="h-12 w-12" style={{ color: teamColor }} />
            )}
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 text-center sm:text-left">
          <div className="mb-1 flex items-center justify-center gap-2 sm:justify-start">
            <Trophy className="h-4 w-4 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">
              Predicted Champion
            </span>
          </div>

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {team?.name ?? "Unknown"}
          </h2>

          <div className="mt-2 flex items-center justify-center gap-4 text-sm text-muted-foreground sm:justify-start">
            <span>
              #{champion.seed} Seed &middot; {champion.region}
            </span>
            <span>
              {champion.wins}-{champion.losses}
            </span>
          </div>

          {confidence != null && (
            <div className="mt-4 flex items-center justify-center gap-2 sm:justify-start">
              <TrendingUp className="h-4 w-4 text-green-400" />
              <span className="text-sm font-medium text-green-400">
                {(confidence * 100).toFixed(1)}% confidence
              </span>
              <div className="h-2 w-24 overflow-hidden rounded-full bg-muted">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${confidence * 100}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                  className="h-full rounded-full bg-green-400"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
