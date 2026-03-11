import { createServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS teams (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  abbreviation TEXT,
  logo_url TEXT,
  conference TEXT,
  color TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS games (
  id TEXT PRIMARY KEY,
  season INTEGER NOT NULL,
  game_date DATE NOT NULL,
  home_team_id TEXT REFERENCES teams(id),
  away_team_id TEXT REFERENCES teams(id),
  home_score INTEGER,
  away_score INTEGER,
  is_neutral_site BOOLEAN DEFAULT false,
  is_conference_game BOOLEAN DEFAULT false,
  is_tournament_game BOOLEAN DEFAULT false,
  tournament_round INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS team_seasons (
  id SERIAL PRIMARY KEY,
  team_id TEXT REFERENCES teams(id),
  season INTEGER NOT NULL,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  adj_offensive_efficiency FLOAT,
  adj_defensive_efficiency FLOAT,
  tempo FLOAT,
  strength_of_schedule FLOAT,
  avg_margin FLOAT,
  recent_form FLOAT,
  seed INTEGER,
  region TEXT,
  UNIQUE(team_id, season)
);

CREATE TABLE IF NOT EXISTS tournament_matchups (
  id SERIAL PRIMARY KEY,
  season INTEGER NOT NULL,
  round INTEGER NOT NULL,
  region TEXT,
  higher_seed INTEGER,
  lower_seed INTEGER,
  winner_team_id TEXT REFERENCES teams(id),
  loser_team_id TEXT REFERENCES teams(id),
  winner_score INTEGER,
  loser_score INTEGER
);

CREATE TABLE IF NOT EXISTS brackets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE,
  season INTEGER DEFAULT 2026,
  predictions JSONB NOT NULL,
  model_weights JSONB,
  created_at TIMESTAMPTZ DEFAULT now(),
  user_id UUID REFERENCES auth.users(id)
);

CREATE INDEX IF NOT EXISTS idx_games_season ON games(season);
CREATE INDEX IF NOT EXISTS idx_games_teams ON games(home_team_id, away_team_id);
CREATE INDEX IF NOT EXISTS idx_team_seasons_lookup ON team_seasons(team_id, season);
CREATE INDEX IF NOT EXISTS idx_tournament_matchups_season ON tournament_matchups(season);
CREATE INDEX IF NOT EXISTS idx_brackets_slug ON brackets(slug);
`;

export async function POST() {
  try {
    const supabase = createServerClient();

    // Execute each statement separately
    const statements = SCHEMA_SQL
      .split(";")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (const stmt of statements) {
      const { error } = await supabase.rpc("exec_sql", {
        query: stmt + ";",
      });
      // If RPC doesn't exist, we'll use the raw SQL approach
      if (error) {
        console.log("RPC not available, tables may need to be created via Supabase dashboard");
      }
    }

    return NextResponse.json({
      message: "Schema setup attempted. If RPC is not configured, please run the SQL from supabase/migrations/001_initial_schema.sql in your Supabase SQL Editor.",
      sql_location: "supabase/migrations/001_initial_schema.sql",
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Setup failed", details: String(error) },
      { status: 500 }
    );
  }
}
