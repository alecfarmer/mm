"use client";

import { MatchupNode } from "./MatchupNode";
import { TeamSeason, Prediction } from "@/lib/types";

interface RegionMatchup {
  round: number;
  region: string;
  teamA: TeamSeason;
  teamB: TeamSeason;
  prediction: Prediction;
}

interface RegionProps {
  name: string;
  matchups: RegionMatchup[];
  onMatchupClick?: (matchup: RegionMatchup) => void;
  side: "left" | "right";
}

export function Region({ name, matchups, onMatchupClick, side }: RegionProps) {
  const roundGroups: Record<number, RegionMatchup[]> = {};
  for (const m of matchups) {
    if (!roundGroups[m.round]) roundGroups[m.round] = [];
    roundGroups[m.round].push(m);
  }

  const rounds = Object.keys(roundGroups)
    .map(Number)
    .sort((a, b) => (side === "left" ? a - b : a - b));

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-center text-xs font-bold uppercase tracking-wider text-primary">
        {name}
      </h3>
      <div
        className={`flex items-center gap-4 ${side === "right" ? "flex-row-reverse" : ""}`}
      >
        {rounds.map((round) => {
          const roundMatchups = roundGroups[round];
          // Increase vertical spacing for later rounds
          const gapClass =
            round === 1
              ? "gap-1"
              : round === 2
                ? "gap-5"
                : round === 3
                  ? "gap-16"
                  : "gap-32";

          return (
            <div
              key={round}
              className={`flex flex-col items-center ${gapClass}`}
            >
              {roundMatchups.map((m, i) => (
                <MatchupNode
                  key={`${m.region}-${m.round}-${i}`}
                  teamA={m.teamA}
                  teamB={m.teamB}
                  winnerId={m.prediction.winner.team_id}
                  confidence={m.prediction.confidence}
                  onClick={() => onMatchupClick?.(m)}
                  compact={round > 2}
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
