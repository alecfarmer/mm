export interface Team {
  id: string;
  name: string;
  abbreviation: string;
  logo_url: string;
  conference: string;
  color: string;
}

export interface TeamSeason {
  team_id: string;
  season: number;
  wins: number;
  losses: number;
  adj_offensive_efficiency: number;
  adj_defensive_efficiency: number;
  tempo: number;
  strength_of_schedule: number;
  avg_margin: number;
  recent_form: number;
  seed: number | null;
  region: string | null;
  team?: Team;
}

export interface Game {
  id: string;
  season: number;
  game_date: string;
  home_team_id: string;
  away_team_id: string;
  home_score: number;
  away_score: number;
  is_neutral_site: boolean;
  is_conference_game: boolean;
  is_tournament_game: boolean;
  tournament_round: number | null;
}

export interface TournamentMatchup {
  id: number;
  season: number;
  round: number;
  region: string;
  higher_seed: number;
  lower_seed: number;
  winner_team_id: string;
  loser_team_id: string;
  winner_score: number;
  loser_score: number;
}

export interface Prediction {
  winner: TeamSeason;
  loser: TeamSeason;
  confidence: number;
  factors: PredictionFactor[];
}

export interface PredictionFactor {
  name: string;
  weight: number;
  favoredTeamId: string;
  value: number;
  description: string;
}

export interface Matchup {
  id: string;
  round: number;
  region: string;
  teamA: TeamSeason;
  teamB: TeamSeason;
  prediction: Prediction;
  nextMatchupId?: string;
}

export interface Bracket {
  id: string;
  slug: string;
  season: number;
  matchups: Matchup[];
  champion: TeamSeason;
  finalFour: TeamSeason[];
  createdAt: string;
}

export type Region = "East" | "West" | "South" | "Midwest";

export const ROUNDS = [
  "First Four",
  "Round of 64",
  "Round of 32",
  "Sweet 16",
  "Elite 8",
  "Final Four",
  "Championship",
] as const;

export type RoundName = (typeof ROUNDS)[number];

export function getRoundName(round: number): RoundName {
  return ROUNDS[round];
}
