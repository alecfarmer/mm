import { createServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const season = parseInt(searchParams.get("season") ?? "2026");

  const supabase = createServerClient();

  const { data, error } = await supabase
    .from("team_seasons")
    .select("*, team:teams(*)")
    .eq("season", season)
    .order("adj_offensive_efficiency", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}
