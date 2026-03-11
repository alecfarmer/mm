import { createServerClient } from "@/lib/supabase/server";
import { fetchAllTeams, mapESPNTeam, fetchTeamSchedule, mapESPNEvent } from "@/lib/espn";
import { NextResponse } from "next/server";

export const maxDuration = 300; // 5 minute timeout for Vercel

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const seasons = body.seasons ?? [2022, 2023, 2024, 2025, 2026];
    const supabase = createServerClient();

    // Step 1: Fetch and upsert all teams
    const espnTeams = await fetchAllTeams();
    const teams = espnTeams.map(mapESPNTeam);

    // Upsert teams in batches
    const batchSize = 50;
    for (let i = 0; i < teams.length; i += batchSize) {
      const batch = teams.slice(i, i + batchSize);
      const { error } = await supabase
        .from("teams")
        .upsert(batch, { onConflict: "id" });
      if (error) {
        console.error("Team upsert error:", error);
      }
    }

    // Step 2: For each season, fetch schedules for a subset of teams
    // We'll pick ~100 top teams to avoid rate limiting (their schedules cover most games)
    let totalGames = 0;
    const processedGameIds = new Set<string>();

    for (const season of seasons) {
      const teamSubset = teams.slice(0, 120); // Top 120 teams cover most games

      for (let t = 0; t < teamSubset.length; t++) {
        const team = teamSubset[t];

        // Rate limit: small delay between requests
        if (t > 0 && t % 10 === 0) {
          await new Promise((r) => setTimeout(r, 1000));
        }

        try {
          const events = await fetchTeamSchedule(team.id, season);
          const games = events
            .map((e) => mapESPNEvent(e))
            .filter((g) => g !== null && !processedGameIds.has(g.id))
            .map((g) => ({
              ...g!,
              season,
            }));

          for (const g of games) {
            processedGameIds.add(g.id);
          }

          if (games.length > 0) {
            // Upsert games in batches
            for (let i = 0; i < games.length; i += batchSize) {
              const batch = games.slice(i, i + batchSize);
              const { error } = await supabase
                .from("games")
                .upsert(batch, { onConflict: "id" });
              if (error) {
                console.error(`Game upsert error for ${team.name}:`, error);
              }
            }
            totalGames += games.length;
          }
        } catch (err) {
          console.error(`Error fetching schedule for ${team.name}:`, err);
        }
      }
    }

    return NextResponse.json({
      message: "Backfill complete",
      teams: teams.length,
      games: totalGames,
      seasons,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Backfill failed", details: String(error) },
      { status: 500 }
    );
  }
}
