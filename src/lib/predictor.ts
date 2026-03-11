import { TeamSeason, Prediction, PredictionFactor } from "./types";
import seedData from "@/data/seed-matchups.json";

const WEIGHTS = {
  efficiency: 0.25,
  seedHistory: 0.15,
  bpi: 0.20,
  strengthOfSchedule: 0.15,
  recentForm: 0.10,
  avgMargin: 0.10,
  experience: 0.05,
};

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

function normalize(value: number, scale: number = 10): number {
  return Math.max(-1, Math.min(1, value / scale));
}

function getSeedMatchupWinRate(
  seedA: number,
  seedB: number
): number {
  const higher = Math.min(seedA, seedB);
  const lower = Math.max(seedA, seedB);
  const key = `${higher}v${lower}`;
  const matchups = seedData.matchups as Record<string, number>;
  return matchups[key] ?? 0.5;
}

export function predictMatchup(
  teamA: TeamSeason,
  teamB: TeamSeason,
  historicalTournamentAppearances?: Record<string, number>
): Prediction {
  const factors: PredictionFactor[] = [];

  // 1. Efficiency margin
  const effA = teamA.adj_offensive_efficiency - teamA.adj_defensive_efficiency;
  const effB = teamB.adj_offensive_efficiency - teamB.adj_defensive_efficiency;
  const effDelta = normalize(effA - effB, 15);
  factors.push({
    name: "Efficiency Margin",
    weight: WEIGHTS.efficiency,
    favoredTeamId: effDelta >= 0 ? teamA.team_id : teamB.team_id,
    value: Math.abs(effDelta),
    description: `Net efficiency: ${teamA.team?.name ?? teamA.team_id} ${effA.toFixed(1)} vs ${teamB.team?.name ?? teamB.team_id} ${effB.toFixed(1)}`,
  });

  // 2. Seed history
  let seedFactor = 0;
  if (teamA.seed && teamB.seed) {
    const winRateForA =
      teamA.seed <= teamB.seed
        ? getSeedMatchupWinRate(teamA.seed, teamB.seed)
        : 1 - getSeedMatchupWinRate(teamB.seed, teamA.seed);
    seedFactor = (winRateForA - 0.5) * 2; // Scale to -1..1
  }
  factors.push({
    name: "Seed History",
    weight: WEIGHTS.seedHistory,
    favoredTeamId: seedFactor >= 0 ? teamA.team_id : teamB.team_id,
    value: Math.abs(seedFactor),
    description: `#${teamA.seed ?? "?"} seed vs #${teamB.seed ?? "?"} seed historical matchup`,
  });

  // 3. BPI / Power ranking (using SOS as proxy combined with efficiency)
  const bpiA = effA * 0.7 + teamA.strength_of_schedule * 0.3;
  const bpiB = effB * 0.7 + teamB.strength_of_schedule * 0.3;
  const bpiDelta = normalize(bpiA - bpiB, 15);
  factors.push({
    name: "Power Rating",
    weight: WEIGHTS.bpi,
    favoredTeamId: bpiDelta >= 0 ? teamA.team_id : teamB.team_id,
    value: Math.abs(bpiDelta),
    description: `Composite power rating advantage`,
  });

  // 4. Strength of schedule
  const sosDelta = normalize(
    teamA.strength_of_schedule - teamB.strength_of_schedule,
    5
  );
  factors.push({
    name: "Strength of Schedule",
    weight: WEIGHTS.strengthOfSchedule,
    favoredTeamId: sosDelta >= 0 ? teamA.team_id : teamB.team_id,
    value: Math.abs(sosDelta),
    description: `SOS: ${teamA.strength_of_schedule.toFixed(2)} vs ${teamB.strength_of_schedule.toFixed(2)}`,
  });

  // 5. Recent form
  const formDelta = normalize(
    (teamA.recent_form - teamB.recent_form) * 10,
    5
  );
  factors.push({
    name: "Recent Form",
    weight: WEIGHTS.recentForm,
    favoredTeamId: formDelta >= 0 ? teamA.team_id : teamB.team_id,
    value: Math.abs(formDelta),
    description: `Last 10 games: ${(teamA.recent_form * 100).toFixed(0)}% vs ${(teamB.recent_form * 100).toFixed(0)}%`,
  });

  // 6. Average margin
  const marginDelta = normalize(teamA.avg_margin - teamB.avg_margin, 15);
  factors.push({
    name: "Avg Margin of Victory",
    weight: WEIGHTS.avgMargin,
    favoredTeamId: marginDelta >= 0 ? teamA.team_id : teamB.team_id,
    value: Math.abs(marginDelta),
    description: `Avg margin: ${teamA.avg_margin.toFixed(1)} vs ${teamB.avg_margin.toFixed(1)}`,
  });

  // 7. Experience
  const expA = historicalTournamentAppearances?.[teamA.team_id] ?? 0;
  const expB = historicalTournamentAppearances?.[teamB.team_id] ?? 0;
  const expDelta = normalize(expA - expB, 5);
  factors.push({
    name: "Tournament Experience",
    weight: WEIGHTS.experience,
    favoredTeamId: expDelta >= 0 ? teamA.team_id : teamB.team_id,
    value: Math.abs(expDelta),
    description: `Tournament appearances (5yr): ${expA} vs ${expB}`,
  });

  // Compute composite score
  let compositeScore = 0;
  for (const f of factors) {
    const sign = f.favoredTeamId === teamA.team_id ? 1 : -1;
    compositeScore += f.weight * f.value * sign;
  }

  const winProbA = sigmoid(compositeScore * 4); // Scale for sharper probabilities
  const confidence = Math.max(winProbA, 1 - winProbA);

  const winner = winProbA >= 0.5 ? teamA : teamB;
  const loser = winProbA >= 0.5 ? teamB : teamA;

  return {
    winner,
    loser,
    confidence: Math.round(confidence * 1000) / 1000,
    factors,
  };
}

export function simulateBracket(
  teams: TeamSeason[],
  historicalTournamentAppearances?: Record<string, number>
): { matchups: Array<{ round: number; region: string; teamA: TeamSeason; teamB: TeamSeason; prediction: Prediction }>; champion: TeamSeason; finalFour: TeamSeason[] } {
  // Sort teams by region and seed
  const regions: Record<string, TeamSeason[]> = {};
  for (const team of teams) {
    if (!team.seed || !team.region) continue;
    if (!regions[team.region]) regions[team.region] = [];
    regions[team.region].push(team);
  }

  // Sort each region by seed
  for (const region of Object.keys(regions)) {
    regions[region].sort((a, b) => (a.seed ?? 99) - (b.seed ?? 99));
  }

  const allMatchups: Array<{
    round: number;
    region: string;
    teamA: TeamSeason;
    teamB: TeamSeason;
    prediction: Prediction;
  }> = [];

  // Standard bracket matchup order for seeds (1v16, 8v9, 5v12, 4v13, 6v11, 3v14, 7v10, 2v15)
  const seedOrder = [
    [1, 16],
    [8, 9],
    [5, 12],
    [4, 13],
    [6, 11],
    [3, 14],
    [7, 10],
    [2, 15],
  ];

  const regionalWinners: TeamSeason[] = [];

  for (const [regionName, regionTeams] of Object.entries(regions)) {
    const teamBySeed: Record<number, TeamSeason> = {};
    for (const t of regionTeams) {
      if (t.seed) teamBySeed[t.seed] = t;
    }

    // Round of 64
    let roundWinners: TeamSeason[] = [];
    for (const [seedA, seedB] of seedOrder) {
      const tA = teamBySeed[seedA];
      const tB = teamBySeed[seedB];
      if (!tA || !tB) continue;

      const prediction = predictMatchup(tA, tB, historicalTournamentAppearances);
      allMatchups.push({
        round: 1,
        region: regionName,
        teamA: tA,
        teamB: tB,
        prediction,
      });
      roundWinners.push(prediction.winner);
    }

    // Round of 32 through Elite 8
    for (let round = 2; round <= 4; round++) {
      const nextWinners: TeamSeason[] = [];
      for (let i = 0; i < roundWinners.length; i += 2) {
        const tA = roundWinners[i];
        const tB = roundWinners[i + 1];
        if (!tA || !tB) continue;

        const prediction = predictMatchup(tA, tB, historicalTournamentAppearances);
        allMatchups.push({
          round,
          region: regionName,
          teamA: tA,
          teamB: tB,
          prediction,
        });
        nextWinners.push(prediction.winner);
      }
      roundWinners = nextWinners;
    }

    if (roundWinners[0]) {
      regionalWinners.push(roundWinners[0]);
    }
  }

  // Final Four
  const finalFour = [...regionalWinners];
  const ffMatchups: TeamSeason[] = [];

  // Semifinal 1: Region 1 winner vs Region 2 winner
  if (regionalWinners.length >= 2) {
    const pred1 = predictMatchup(
      regionalWinners[0],
      regionalWinners[1],
      historicalTournamentAppearances
    );
    allMatchups.push({
      round: 5,
      region: "Final Four",
      teamA: regionalWinners[0],
      teamB: regionalWinners[1],
      prediction: pred1,
    });
    ffMatchups.push(pred1.winner);
  }

  // Semifinal 2: Region 3 winner vs Region 4 winner
  if (regionalWinners.length >= 4) {
    const pred2 = predictMatchup(
      regionalWinners[2],
      regionalWinners[3],
      historicalTournamentAppearances
    );
    allMatchups.push({
      round: 5,
      region: "Final Four",
      teamA: regionalWinners[2],
      teamB: regionalWinners[3],
      prediction: pred2,
    });
    ffMatchups.push(pred2.winner);
  }

  // Championship
  let champion: TeamSeason = ffMatchups[0] ?? regionalWinners[0] ?? teams[0];
  if (ffMatchups.length >= 2) {
    const champPred = predictMatchup(
      ffMatchups[0],
      ffMatchups[1],
      historicalTournamentAppearances
    );
    allMatchups.push({
      round: 6,
      region: "Championship",
      teamA: ffMatchups[0],
      teamB: ffMatchups[1],
      prediction: champPred,
    });
    champion = champPred.winner;
  }

  return { matchups: allMatchups, champion, finalFour };
}
