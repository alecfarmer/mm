import { Game } from "./types";

interface TeamGameStats {
  wins: number;
  losses: number;
  totalPoints: number;
  totalPointsAllowed: number;
  totalGames: number;
  marginSum: number;
  opponentIds: string[];
  last10Results: boolean[];
}

export function computeTeamStats(
  teamId: string,
  games: Game[]
): TeamGameStats {
  const stats: TeamGameStats = {
    wins: 0,
    losses: 0,
    totalPoints: 0,
    totalPointsAllowed: 0,
    totalGames: 0,
    marginSum: 0,
    opponentIds: [],
    last10Results: [],
  };

  // Sort games by date
  const sortedGames = [...games].sort(
    (a, b) => new Date(a.game_date).getTime() - new Date(b.game_date).getTime()
  );

  for (const game of sortedGames) {
    const isHome = game.home_team_id === teamId;
    const isAway = game.away_team_id === teamId;
    if (!isHome && !isAway) continue;

    const teamScore = isHome ? game.home_score : game.away_score;
    const oppScore = isHome ? game.away_score : game.home_score;
    const oppId = isHome ? game.away_team_id : game.home_team_id;

    if (teamScore == null || oppScore == null) continue;

    stats.totalGames++;
    stats.totalPoints += teamScore;
    stats.totalPointsAllowed += oppScore;
    stats.marginSum += teamScore - oppScore;
    stats.opponentIds.push(oppId);

    const won = teamScore > oppScore;
    if (won) stats.wins++;
    else stats.losses++;

    stats.last10Results.push(won);
    if (stats.last10Results.length > 10) {
      stats.last10Results.shift();
    }
  }

  return stats;
}

export function computeEfficiency(stats: TeamGameStats) {
  if (stats.totalGames === 0) return { offense: 0, defense: 0, tempo: 0 };

  // Approximate possessions per game (simplified)
  const avgPoints = stats.totalPoints / stats.totalGames;
  const avgPointsAllowed = stats.totalPointsAllowed / stats.totalGames;
  const estimatedPossessions = (avgPoints + avgPointsAllowed) / 2 + 5; // rough estimate

  return {
    offense: (avgPoints / estimatedPossessions) * 100,
    defense: (avgPointsAllowed / estimatedPossessions) * 100,
    tempo: estimatedPossessions,
  };
}

export function computeRecentForm(stats: TeamGameStats): number {
  if (stats.last10Results.length === 0) return 0.5;
  const wins = stats.last10Results.filter(Boolean).length;
  return wins / stats.last10Results.length;
}

export function computeAvgMargin(stats: TeamGameStats): number {
  if (stats.totalGames === 0) return 0;
  return stats.marginSum / stats.totalGames;
}

export function computeSOS(
  teamId: string,
  games: Game[],
  allTeamRecords: Record<string, { wins: number; losses: number }>
): number {
  const teamGames = games.filter(
    (g) => g.home_team_id === teamId || g.away_team_id === teamId
  );

  if (teamGames.length === 0) return 0;

  let totalOppWinPct = 0;
  let oppCount = 0;

  for (const game of teamGames) {
    const oppId =
      game.home_team_id === teamId ? game.away_team_id : game.home_team_id;
    const oppRecord = allTeamRecords[oppId];
    if (oppRecord && oppRecord.wins + oppRecord.losses > 0) {
      totalOppWinPct +=
        oppRecord.wins / (oppRecord.wins + oppRecord.losses);
      oppCount++;
    }
  }

  return oppCount > 0 ? totalOppWinPct / oppCount : 0.5;
}
