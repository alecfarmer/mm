"use client";

import { useEffect, useState } from "react";
import { ChampionPick } from "@/components/dashboard/ChampionPick";
import { FinalFourCards } from "@/components/dashboard/FinalFourCards";
import { PredictionTable } from "@/components/dashboard/PredictionTable";
import { StatsLeaderboard } from "@/components/dashboard/StatsLeaderboard";
import { Loader2, Database, Play } from "lucide-react";
import { TeamSeason } from "@/lib/types";

interface BracketData {
  matchups: Array<{
    round: number;
    region: string;
    teamA: TeamSeason;
    teamB: TeamSeason;
    prediction: {
      winner: TeamSeason;
      loser: TeamSeason;
      confidence: number;
      factors: Array<{ name: string; weight: number; value: number; favoredTeamId: string; description: string }>;
    };
  }>;
  champion: TeamSeason | null;
  finalFour: TeamSeason[];
  message?: string;
}

export default function DashboardPage() {
  const [data, setData] = useState<BracketData | null>(null);
  const [allTeams, setAllTeams] = useState<TeamSeason[]>([]);
  const [loading, setLoading] = useState(true);
  const [ingesting, setIngesting] = useState(false);
  const [ingestStatus, setIngestStatus] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [bracketRes, teamsRes] = await Promise.all([
        fetch("/api/bracket"),
        fetch("/api/teams"),
      ]);
      const bracketData = await bracketRes.json();
      const teamsData = await teamsRes.json();

      setData(bracketData);
      setAllTeams(Array.isArray(teamsData) ? teamsData : []);
    } catch (err) {
      console.error("Failed to load data:", err);
    }
    setLoading(false);
  }

  async function runIngest() {
    setIngesting(true);
    try {
      setIngestStatus("Ingesting team & game data (this may take a few minutes)...");
      const backfillRes = await fetch("/api/ingest/backfill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seasons: [2022, 2023, 2024, 2025, 2026] }),
      });
      const backfillData = await backfillRes.json();
      setIngestStatus(`Backfill done: ${backfillData.teams} teams, ${backfillData.games} games. Computing stats...`);

      for (const season of [2022, 2023, 2024, 2025, 2026]) {
        setIngestStatus(`Computing stats for ${season}...`);
        await fetch("/api/ingest/compute-stats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ season }),
        });
      }

      setIngestStatus("Extracting tournament history...");
      await fetch("/api/ingest/tournaments", { method: "POST" });

      setIngestStatus("Done! Reloading predictions...");
      await loadData();
      setIngestStatus("");
    } catch (err) {
      setIngestStatus(`Error: ${err}`);
    }
    setIngesting(false);
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">
            Loading predictions...
          </span>
        </div>
      </div>
    );
  }

  const hasData = data?.matchups && data.matchups.length > 0;

  const tableRows = (data?.matchups ?? []).map((m) => ({
    round: m.round,
    region: m.region,
    teamA: {
      name: m.teamA.team?.name ?? m.teamA.team_id,
      seed: m.teamA.seed,
      logo_url: m.teamA.team?.logo_url ?? "",
      color: m.teamA.team?.color ?? "#666",
    },
    teamB: {
      name: m.teamB.team?.name ?? m.teamB.team_id,
      seed: m.teamB.seed,
      logo_url: m.teamB.team?.logo_url ?? "",
      color: m.teamB.team?.color ?? "#666",
    },
    winner: {
      name: m.prediction.winner.team?.name ?? m.prediction.winner.team_id,
      seed: m.prediction.winner.seed,
      logo_url: m.prediction.winner.team?.logo_url ?? "",
      color: m.prediction.winner.team?.color ?? "#666",
    },
    confidence: m.prediction.confidence,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          March Madness 2026 Predictions
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          AI-powered bracket predictions using 5 years of NCAA data
        </p>
      </div>

      {!hasData && (
        <div className="glass-card p-8 text-center">
          <Database className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
          <h2 className="text-xl font-semibold">Setup Required</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Before generating predictions, we need to ingest NCAA game data from
            ESPN. This will fetch 5 seasons of game results and compute team
            statistics.
          </p>
          <p className="mx-auto mt-2 max-w-md text-xs text-muted-foreground">
            Make sure you&apos;ve created the database tables first by running the SQL
            from <code className="text-primary">supabase/migrations/001_initial_schema.sql</code> in
            your Supabase SQL Editor.
          </p>
          <button
            onClick={runIngest}
            disabled={ingesting}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {ingesting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Ingesting...
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Start Data Ingestion
              </>
            )}
          </button>
          {ingestStatus && (
            <p className="mt-4 text-sm text-muted-foreground">
              {ingestStatus}
            </p>
          )}
        </div>
      )}

      {hasData && (
        <>
          <ChampionPick
            champion={data!.champion}
            confidence={
              data!.matchups.find((m) => m.round === 6)?.prediction.confidence
            }
          />
          <FinalFourCards teams={data!.finalFour} />
          <PredictionTable matchups={tableRows} />
          <StatsLeaderboard teams={allTeams} />
        </>
      )}
    </div>
  );
}
