import { createServerClient } from "@/lib/supabase/server";
import { simulateBracket } from "@/lib/predictor";
import { TeamSeason } from "@/lib/types";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const supabase = createServerClient();

    // Fetch current season team stats with team info
    const { data: teamSeasons, error } = await supabase
      .from("team_seasons")
      .select("*, team:teams(*)")
      .eq("season", 2026)
      .not("seed", "is", null)
      .order("seed", { ascending: true });

    if (error || !teamSeasons || teamSeasons.length === 0) {
      // Return demo data if no real data
      return NextResponse.json({
        message: "No seeded teams found. Run /api/ingest/backfill first, then set seeds in team_seasons.",
        matchups: [],
        champion: null,
        finalFour: [],
      });
    }

    // Get historical tournament appearances
    const { data: tourneyHistory } = await supabase
      .from("tournament_matchups")
      .select("winner_team_id, loser_team_id")
      .gte("season", 2022);

    const appearances: Record<string, number> = {};
    for (const m of tourneyHistory ?? []) {
      appearances[m.winner_team_id] = (appearances[m.winner_team_id] ?? 0) + 1;
      appearances[m.loser_team_id] = (appearances[m.loser_team_id] ?? 0) + 1;
    }
    // Normalize to number of seasons appeared
    const teamAppearances: Record<string, number> = {};
    for (const [teamId, count] of Object.entries(appearances)) {
      teamAppearances[teamId] = Math.min(count, 5); // Cap at 5
    }

    const result = simulateBracket(
      teamSeasons as TeamSeason[],
      teamAppearances
    );

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: "Bracket generation failed", details: String(error) },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = createServerClient();
    const body = await request.json();

    // Save bracket
    const slug =
      Math.random().toString(36).substring(2, 8) +
      Math.random().toString(36).substring(2, 8);

    const { data, error } = await supabase
      .from("brackets")
      .insert({
        slug,
        season: 2026,
        predictions: body.predictions ?? body,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: "Failed to save bracket", details: error }, { status: 500 });
    }

    return NextResponse.json({ id: data.id, slug: data.slug });
  } catch (error) {
    return NextResponse.json(
      { error: "Save failed", details: String(error) },
      { status: 500 }
    );
  }
}
