"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { MatchupCard } from "@/components/matchup/MatchupCard";
import { Loader2 } from "lucide-react";
import Link from "next/link";

export default function MatchupPage() {
  const params = useParams();
  const id = params.id as string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<{ teamA: any; teamB: any; prediction: any; round: number; region: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // ID format: "teamAId-vs-teamBId"
    const parts = id.split("-vs-");
    if (parts.length !== 2) {
      setLoading(false);
      return;
    }

    fetch("/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teamAId: parts[0], teamBId: parts[1] }),
    })
      .then((r) => r.json())
      .then((pred) => {
        setData({
          teamA: pred.winner.team_id === parts[0] ? pred.winner : pred.loser,
          teamB: pred.winner.team_id === parts[1] ? pred.winner : pred.loser,
          prediction: pred,
          round: 0,
          region: "Custom",
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold">Matchup Not Found</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Use format: /matchup/teamAId-vs-teamBId
          </p>
          <Link href="/" className="mt-4 text-sm text-primary hover:underline">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <MatchupCard
        teamA={data.teamA}
        teamB={data.teamB}
        prediction={data.prediction}
        round={data.round}
        region={data.region}
      />
    </div>
  );
}
