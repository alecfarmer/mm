const ESPN_BASE = "https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball";

interface ESPNTeam {
  id: string;
  displayName: string;
  abbreviation: string;
  color?: string;
  logos?: { href: string }[];
  groups?: { name: string };
}

interface ESPNEvent {
  id: string;
  date: string;
  competitions: {
    id: string;
    neutralSite: boolean;
    conferenceCompetition: boolean;
    competitors: {
      id: string;
      homeAway: "home" | "away";
      score: string;
      team: { id: string };
    }[];
    notes?: { headline: string }[];
  }[];
}

export async function fetchAllTeams(page = 1): Promise<ESPNTeam[]> {
  const teams: ESPNTeam[] = [];
  let currentPage = page;
  const limit = 100;

  while (true) {
    const url = `${ESPN_BASE}/teams?limit=${limit}&page=${currentPage}`;
    const res = await fetch(url);
    if (!res.ok) break;
    const data = await res.json();
    const pageTeams = data.sports?.[0]?.leagues?.[0]?.teams?.map(
      (t: { team: ESPNTeam }) => t.team
    ) ?? [];
    teams.push(...pageTeams);
    if (pageTeams.length < limit) break;
    currentPage++;
  }

  return teams;
}

export function mapESPNTeam(t: ESPNTeam) {
  return {
    id: t.id,
    name: t.displayName,
    abbreviation: t.abbreviation || "",
    logo_url: t.logos?.[0]?.href || "",
    conference: t.groups?.name || "Unknown",
    color: t.color ? `#${t.color}` : "#666666",
  };
}

export async function fetchTeamSchedule(
  teamId: string,
  season: number
): Promise<ESPNEvent[]> {
  const url = `${ESPN_BASE}/teams/${teamId}/schedule?season=${season}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  return data.events ?? [];
}

export function mapESPNEvent(event: ESPNEvent) {
  const comp = event.competitions[0];
  if (!comp) return null;

  const home = comp.competitors.find((c) => c.homeAway === "home");
  const away = comp.competitors.find((c) => c.homeAway === "away");

  if (!home || !away) return null;

  const homeScore = parseInt(home.score, 10);
  const awayScore = parseInt(away.score, 10);

  if (isNaN(homeScore) || isNaN(awayScore)) return null;

  const notes = comp.notes?.[0]?.headline?.toLowerCase() ?? "";
  const isTournament =
    notes.includes("ncaa tournament") ||
    notes.includes("ncaa men's basketball tournament");

  let tournamentRound: number | null = null;
  if (isTournament) {
    if (notes.includes("first four")) tournamentRound = 0;
    else if (notes.includes("1st round") || notes.includes("first round"))
      tournamentRound = 1;
    else if (notes.includes("2nd round") || notes.includes("second round"))
      tournamentRound = 2;
    else if (notes.includes("sweet 16") || notes.includes("regional semifinal"))
      tournamentRound = 3;
    else if (notes.includes("elite 8") || notes.includes("regional final") || notes.includes("elite eight"))
      tournamentRound = 4;
    else if (notes.includes("final four") || notes.includes("national semifinal"))
      tournamentRound = 5;
    else if (notes.includes("championship") || notes.includes("national championship"))
      tournamentRound = 6;
    else tournamentRound = 1;
  }

  return {
    id: event.id,
    game_date: event.date.split("T")[0],
    home_team_id: home.team.id,
    away_team_id: away.team.id,
    home_score: homeScore,
    away_score: awayScore,
    is_neutral_site: comp.neutralSite || false,
    is_conference_game: comp.conferenceCompetition || false,
    is_tournament_game: isTournament,
    tournament_round: tournamentRound,
  };
}

export async function fetchRankings(): Promise<
  { teamId: string; rank: number; type: string }[]
> {
  const url = `${ESPN_BASE}/rankings`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();

  const rankings: { teamId: string; rank: number; type: string }[] = [];

  for (const ranking of data.rankings ?? []) {
    const type = ranking.name?.toLowerCase() ?? "";
    for (const rank of ranking.ranks ?? []) {
      rankings.push({
        teamId: rank.team?.id ?? "",
        rank: rank.current ?? 0,
        type,
      });
    }
  }

  return rankings;
}

export async function fetchTeamStats(
  teamId: string,
  season: number
): Promise<Record<string, number>> {
  const url = `${ESPN_BASE}/teams/${teamId}/statistics?season=${season}`;
  const res = await fetch(url);
  if (!res.ok) return {};
  const data = await res.json();

  const stats: Record<string, number> = {};
  const categories = data.results?.stats?.categories ?? [];

  for (const cat of categories) {
    for (const stat of cat.stats ?? []) {
      if (stat.name && stat.value !== undefined) {
        stats[stat.name] = parseFloat(stat.value);
      }
    }
  }

  return stats;
}
