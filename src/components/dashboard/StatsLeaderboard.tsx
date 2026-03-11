"use client";

import { motion } from "framer-motion";
import { Swords, Shield, Zap } from "lucide-react";
import { TeamBadge } from "@/components/ui/TeamBadge";
import { TeamSeason } from "@/lib/types";

interface StatsLeaderboardProps {
  teams: TeamSeason[];
}

export function StatsLeaderboard({ teams }: StatsLeaderboardProps) {
  if (teams.length === 0) return null;

  const topOffense = [...teams]
    .sort((a, b) => b.adj_offensive_efficiency - a.adj_offensive_efficiency)
    .slice(0, 5);

  const topDefense = [...teams]
    .sort((a, b) => a.adj_defensive_efficiency - b.adj_defensive_efficiency)
    .slice(0, 5);

  const topMargin = [...teams]
    .sort((a, b) => b.avg_margin - a.avg_margin)
    .slice(0, 5);

  const categories = [
    {
      title: "Best Offense",
      icon: Swords,
      teams: topOffense,
      stat: (t: TeamSeason) => t.adj_offensive_efficiency.toFixed(1),
      color: "text-red-400",
    },
    {
      title: "Best Defense",
      icon: Shield,
      teams: topDefense,
      stat: (t: TeamSeason) => t.adj_defensive_efficiency.toFixed(1),
      color: "text-blue-400",
    },
    {
      title: "Largest Margin",
      icon: Zap,
      teams: topMargin,
      stat: (t: TeamSeason) => `+${t.avg_margin.toFixed(1)}`,
      color: "text-green-400",
    },
  ];

  return (
    <div>
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Stats Leaders
      </h3>
      <div className="grid gap-3 sm:grid-cols-3">
        {categories.map((cat, ci) => {
          const Icon = cat.icon;
          return (
            <motion.div
              key={cat.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * ci }}
              className="glass-card p-4"
            >
              <div className="mb-3 flex items-center gap-2">
                <Icon className={`h-4 w-4 ${cat.color}`} />
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {cat.title}
                </span>
              </div>
              <div className="space-y-2">
                {cat.teams.map((t, i) => (
                  <div
                    key={t.team_id}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-4 text-right text-xs text-muted-foreground">
                        {i + 1}
                      </span>
                      <TeamBadge
                        name={t.team?.name ?? t.team_id}
                        logoUrl={t.team?.logo_url}
                        size="sm"
                      />
                    </div>
                    <span className={`font-mono text-xs ${cat.color}`}>
                      {cat.stat(t)}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
