"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { BracketView } from "@/components/bracket/BracketView";
import { Loader2, ExternalLink } from "lucide-react";
import Link from "next/link";

export default function SharedBracketPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [data, setData] = useState<{ predictions: { matchups: never[]; champion: null; finalFour: never[] } } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/bracket/${slug}`)
      .then((r) => {
        if (!r.ok) throw new Error("Bracket not found");
        return r.json();
      })
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold">Bracket Not Found</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            This shared bracket link may be invalid or expired.
          </p>
          <Link
            href="/bracket"
            className="mt-4 inline-flex items-center gap-2 text-sm text-primary hover:underline"
          >
            View current predictions <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>
    );
  }

  const predictions = data.predictions;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Shared Bracket
          </h1>
          <p className="text-sm text-muted-foreground">
            Read-only view of a shared bracket prediction
          </p>
        </div>
        <Link
          href="/bracket"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Generate Your Own
        </Link>
      </div>

      <BracketView
        matchups={predictions.matchups ?? []}
        champion={predictions.champion ?? null}
      />
    </div>
  );
}
