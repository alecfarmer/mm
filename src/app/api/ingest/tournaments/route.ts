import { createServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const maxDuration = 60;

export async function POST() {
  try {
    const supabase = createServerClient();

    // Fetch all tournament games
    const { data: games, error } = await supabase
      .from("games")
      .select("*, home_team:teams!games_home_team_id_fkey(id, name), away_team:teams!games_away_team_id_fkey(id, name)")
      .eq("is_tournament_game", true)
      .not("tournament_round", "is", null)
      .order("season", { ascending: true });

    if (error || !games) {
      return NextResponse.json({ error: "Failed to fetch tournament games", details: error }, { status: 500 });
    }

    // Get team seeds from team_seasons
    const { data: seedData } = await supabase
      .from("team_seasons")
      .select("team_id, season, seed, region")
      .not("seed", "is", null);

    const seedMap: Record<string, { seed: number; region: string }> = {};
    for (const s of seedData ?? []) {
      seedMap[`${s.team_id}_${s.season}`] = { seed: s.seed, region: s.region };
    }

    const matchups = [];
    for (const game of games) {
      const homeSeedInfo = seedMap[`${game.home_team_id}_${game.season}`];
      const awaySeedInfo = seedMap[`${game.away_team_id}_${game.season}`];

      const homeSeed = homeSeedInfo?.seed ?? 99;
      const awaySeed = awaySeedInfo?.seed ?? 99;

      const homeWon = game.home_score > game.away_score;
      const winnerId = homeWon ? game.home_team_id : game.away_team_id;
      const loserId = homeWon ? game.away_team_id : game.home_team_id;
      const winnerScore = homeWon ? game.home_score : game.away_score;
      const loserScore = homeWon ? game.away_score : game.home_score;

      matchups.push({
        season: game.season,
        round: game.tournament_round,
        region: homeSeedInfo?.region ?? awaySeedInfo?.region ?? "Unknown",
        higher_seed: Math.min(homeSeed, awaySeed),
        lower_seed: Math.max(homeSeed, awaySeed),
        winner_team_id: winnerId,
        loser_team_id: loserId,
        winner_score: winnerScore,
        loser_score: loserScore,
      });
    }

    if (matchups.length > 0) {
      // Clear existing and re-insert
      await supabase.from("tournament_matchups").delete().neq("id", 0);

      const batchSize = 50;
      for (let i = 0; i < matchups.length; i += batchSize) {
        const batch = matchups.slice(i, i + batchSize);
        const { error: insertError } = await supabase
          .from("tournament_matchups")
          .insert(batch);
        if (insertError) {
          console.error("Tournament matchup insert error:", insertError);
        }
      }
    }

    return NextResponse.json({
      message: "Tournament matchups extracted",
      count: matchups.length,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Tournament extraction failed", details: String(error) },
      { status: 500 }
    );
  }
}
