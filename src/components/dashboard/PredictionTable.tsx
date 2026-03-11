"use client";

import { useState, useMemo } from "react";
import { ChevronDown, ChevronUp, Filter } from "lucide-react";
import { TeamBadge } from "@/components/ui/TeamBadge";
import { Prediction, getRoundName } from "@/lib/types";
import { cn } from "@/lib/utils";

interface MatchupRow {
  round: number;
  region: string;
  teamA: { name: string; seed: number | null; logo_url: string; color: string };
  teamB: { name: string; seed: number | null; logo_url: string; color: string };
  winner: { name: string; seed: number | null; logo_url: string; color: string };
  confidence: number;
}

interface PredictionTableProps {
  matchups: MatchupRow[];
}

type SortKey = "round" | "confidence" | "region";

export function PredictionTable({ matchups }: PredictionTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("round");
  const [sortAsc, setSortAsc] = useState(true);
  const [filterRound, setFilterRound] = useState<number | null>(null);

  const sorted = useMemo(() => {
    let filtered = filterRound != null
      ? matchups.filter((m) => m.round === filterRound)
      : matchups;

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "round") cmp = a.round - b.round;
      else if (sortKey === "confidence") cmp = a.confidence - b.confidence;
      else if (sortKey === "region") cmp = a.region.localeCompare(b.region);
      return sortAsc ? cmp : -cmp;
    });
  }, [matchups, sortKey, sortAsc, filterRound]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else {
      setSortKey(key);
      setSortAsc(key === "round");
    }
  };

  const SortIcon = sortAsc ? ChevronUp : ChevronDown;
  const rounds = [...new Set(matchups.map((m) => m.round))].sort();

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          All Predictions
        </h3>
        <div className="flex items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-muted-foreground" />
          <div className="flex gap-1">
            <button
              onClick={() => setFilterRound(null)}
              className={cn(
                "rounded-md px-2 py-1 text-xs font-medium transition-colors",
                filterRound === null
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              All
            </button>
            {rounds.map((r) => (
              <button
                key={r}
                onClick={() => setFilterRound(r)}
                className={cn(
                  "rounded-md px-2 py-1 text-xs font-medium transition-colors",
                  filterRound === r
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                )}
              >
                {getRoundName(r)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th
                  className="cursor-pointer px-4 py-3 hover:text-foreground"
                  onClick={() => toggleSort("round")}
                >
                  <span className="flex items-center gap-1">
                    Round
                    {sortKey === "round" && <SortIcon className="h-3 w-3" />}
                  </span>
                </th>
                <th
                  className="cursor-pointer px-4 py-3 hover:text-foreground"
                  onClick={() => toggleSort("region")}
                >
                  <span className="flex items-center gap-1">
                    Region
                    {sortKey === "region" && <SortIcon className="h-3 w-3" />}
                  </span>
                </th>
                <th className="px-4 py-3">Matchup</th>
                <th className="px-4 py-3">Winner</th>
                <th
                  className="cursor-pointer px-4 py-3 text-right hover:text-foreground"
                  onClick={() => toggleSort("confidence")}
                >
                  <span className="flex items-center justify-end gap-1">
                    Confidence
                    {sortKey === "confidence" && (
                      <SortIcon className="h-3 w-3" />
                    )}
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((m, i) => (
                <tr
                  key={i}
                  className="border-b border-border/50 transition-colors hover:bg-secondary/50"
                >
                  <td className="px-4 py-2.5">
                    <span className="rounded bg-muted px-2 py-0.5 text-xs font-medium">
                      {getRoundName(m.round)}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-muted-foreground">
                    {m.region}
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <TeamBadge
                        name={m.teamA.name}
                        seed={m.teamA.seed}
                        logoUrl={m.teamA.logo_url}
                        size="sm"
                      />
                      <span className="text-xs text-muted-foreground">vs</span>
                      <TeamBadge
                        name={m.teamB.name}
                        seed={m.teamB.seed}
                        logoUrl={m.teamB.logo_url}
                        size="sm"
                      />
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <TeamBadge
                      name={m.winner.name}
                      seed={m.winner.seed}
                      logoUrl={m.winner.logo_url}
                      color={m.winner.color}
                      size="sm"
                    />
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{
                            width: `${m.confidence * 100}%`,
                          }}
                        />
                      </div>
                      <span className="font-mono text-xs">
                        {(m.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {sorted.length === 0 && (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No predictions to display
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
