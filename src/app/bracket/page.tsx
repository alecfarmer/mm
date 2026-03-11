"use client";

import { useEffect, useState } from "react";
import { BracketView } from "@/components/bracket/BracketView";
import { Loader2, Share2, Check } from "lucide-react";
import { TeamSeason, Prediction } from "@/lib/types";

interface BracketMatchup {
  round: number;
  region: string;
  teamA: TeamSeason;
  teamB: TeamSeason;
  prediction: Prediction;
}

interface BracketData {
  matchups: BracketMatchup[];
  champion: TeamSeason | null;
  finalFour: TeamSeason[];
  message?: string;
}

export default function BracketPage() {
  const [data, setData] = useState<BracketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/bracket")
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function saveBracket() {
    if (!data) return;
    setSaving(true);
    try {
      const res = await fetch("/api/bracket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ predictions: data }),
      });
      const result = await res.json();
      if (result.slug) {
        setShareUrl(`${window.location.origin}/bracket/${result.slug}`);
      }
    } catch (err) {
      console.error("Failed to save:", err);
    }
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">
            Loading bracket...
          </span>
        </div>
      </div>
    );
  }

  if (!data?.matchups?.length) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold">No Bracket Data</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Go to the Dashboard and run data ingestion first. Then set tournament
            seeds in the team_seasons table.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Tournament Bracket
          </h1>
          <p className="text-sm text-muted-foreground">
            Click any matchup for detailed analysis
          </p>
        </div>
        <button
          onClick={saveBracket}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary/80"
        >
          {shareUrl ? (
            <>
              <Check className="h-4 w-4 text-green-400" />
              Saved
            </>
          ) : saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4" />
              Share Bracket
            </>
          )}
        </button>
      </div>

      {shareUrl && (
        <div className="glass-card flex items-center gap-3 p-3">
          <span className="text-xs text-muted-foreground">Share URL:</span>
          <code className="flex-1 truncate text-xs text-primary">
            {shareUrl}
          </code>
          <button
            onClick={() => navigator.clipboard.writeText(shareUrl)}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Copy
          </button>
        </div>
      )}

      <BracketView matchups={data.matchups} champion={data.champion} />
    </div>
  );
}
