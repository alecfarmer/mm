import { createServerClient } from "@/lib/supabase/server";
import { computeTeamStats, computeEfficiency, computeRecentForm, computeAvgMargin, computeSOS } from "@/lib/stats";
import { Game } from "@/lib/types";
import { NextResponse } from "next/server";

export const maxDuration = 300;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const season = body.season ?? 2026;
    const supabase = createServerClient();

    // Fetch all games for the season
    const { data: games, error: gamesError } = await supabase
      .from("games")
      .select("*")
      .eq("season", season);

    if (gamesError || !games) {
      return NextResponse.json({ error: "Failed to fetch games", details: gamesError }, { status: 500 });
    }

    // Fetch all teams
    const { data: teams, error: teamsError } = await supabase
      .from("teams")
      .select("id");

    if (teamsError || !teams) {
      return NextResponse.json({ error: "Failed to fetch teams", details: teamsError }, { status: 500 });
    }

    // First pass: compute basic records for all teams (needed for SOS)
    const allTeamRecords: Record<string, { wins: number; losses: number }> = {};
    for (const team of teams) {
      const stats = computeTeamStats(team.id, games as Game[]);
      allTeamRecords[team.id] = { wins: stats.wins, losses: stats.losses };
    }

    // Second pass: compute full stats
    const teamSeasons = [];
    for (const team of teams) {
      const stats = computeTeamStats(team.id, games as Game[]);
      if (stats.totalGames === 0) continue;

      const eff = computeEfficiency(stats);
      const recentForm = computeRecentForm(stats);
      const avgMargin = computeAvgMargin(stats);
      const sos = computeSOS(team.id, games as Game[], allTeamRecords);

      teamSeasons.push({
        team_id: team.id,
        season,
        wins: stats.wins,
        losses: stats.losses,
        adj_offensive_efficiency: eff.offense,
        adj_defensive_efficiency: eff.defense,
        tempo: eff.tempo,
        strength_of_schedule: sos,
        avg_margin: avgMargin,
        recent_form: recentForm,
      });
    }

    // Upsert team_seasons
    const batchSize = 50;
    for (let i = 0; i < teamSeasons.length; i += batchSize) {
      const batch = teamSeasons.slice(i, i + batchSize);
      const { error } = await supabase
        .from("team_seasons")
        .upsert(batch, { onConflict: "team_id,season" });
      if (error) {
        console.error("team_seasons upsert error:", error);
      }
    }

    return NextResponse.json({
      message: "Stats computed",
      season,
      teamsProcessed: teamSeasons.length,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Stats computation failed", details: String(error) },
      { status: 500 }
    );
  }
}
