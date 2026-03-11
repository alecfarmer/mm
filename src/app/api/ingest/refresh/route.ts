import { createServerClient } from "@/lib/supabase/server";
import { fetchAllTeams, mapESPNTeam, fetchTeamSchedule, mapESPNEvent } from "@/lib/espn";
import { NextResponse } from "next/server";

export const maxDuration = 120;

export async function POST() {
  try {
    const supabase = createServerClient();
    const season = 2026;

    // Fetch and update teams
    const espnTeams = await fetchAllTeams();
    const teams = espnTeams.map(mapESPNTeam);

    const batchSize = 50;
    for (let i = 0; i < teams.length; i += batchSize) {
      await supabase
        .from("teams")
        .upsert(teams.slice(i, i + batchSize), { onConflict: "id" });
    }

    // Refresh current season games for top teams
    let newGames = 0;
    const topTeams = teams.slice(0, 80);

    for (let t = 0; t < topTeams.length; t++) {
      if (t > 0 && t % 10 === 0) {
        await new Promise((r) => setTimeout(r, 500));
      }

      try {
        const events = await fetchTeamSchedule(topTeams[t].id, season);
        const games = events
          .map((e) => mapESPNEvent(e))
          .filter((g) => g !== null)
          .map((g) => ({ ...g!, season }));

        if (games.length > 0) {
          for (let i = 0; i < games.length; i += batchSize) {
            await supabase
              .from("games")
              .upsert(games.slice(i, i + batchSize), { onConflict: "id" });
          }
          newGames += games.length;
        }
      } catch (err) {
        console.error(`Refresh error for ${topTeams[t].name}:`, err);
      }
    }

    return NextResponse.json({
      message: "Refresh complete",
      teamsUpdated: teams.length,
      gamesProcessed: newGames,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Refresh failed", details: String(error) },
      { status: 500 }
    );
  }
}
