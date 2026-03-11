import { createServerClient } from "@/lib/supabase/server";
import { predictMatchup } from "@/lib/predictor";
import { TeamSeason } from "@/lib/types";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { teamAId, teamBId, season = 2026 } = await request.json();

    if (!teamAId || !teamBId) {
      return NextResponse.json({ error: "teamAId and teamBId required" }, { status: 400 });
    }

    const supabase = createServerClient();

    const [teamAResult, teamBResult] = await Promise.all([
      supabase
        .from("team_seasons")
        .select("*, team:teams(*)")
        .eq("team_id", teamAId)
        .eq("season", season)
        .single(),
      supabase
        .from("team_seasons")
        .select("*, team:teams(*)")
        .eq("team_id", teamBId)
        .eq("season", season)
        .single(),
    ]);

    if (teamAResult.error || teamBResult.error) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    const prediction = predictMatchup(
      teamAResult.data as TeamSeason,
      teamBResult.data as TeamSeason
    );

    return NextResponse.json(prediction);
  } catch (error) {
    return NextResponse.json(
      { error: "Prediction failed", details: String(error) },
      { status: 500 }
    );
  }
}
