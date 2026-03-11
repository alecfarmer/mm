"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Region } from "./Region";
import { MatchupNode } from "./MatchupNode";
import { MatchupCard } from "@/components/matchup/MatchupCard";
import { TeamSeason, Prediction } from "@/lib/types";

interface BracketMatchup {
  round: number;
  region: string;
  teamA: TeamSeason;
  teamB: TeamSeason;
  prediction: Prediction;
}

interface BracketViewProps {
  matchups: BracketMatchup[];
  champion: TeamSeason | null;
}

export function BracketView({ matchups, champion }: BracketViewProps) {
  const [selectedMatchup, setSelectedMatchup] = useState<BracketMatchup | null>(
    null
  );
  const [activeTab, setActiveTab] = useState<string | null>(null);

  // Group matchups by region
  const regionMatchups: Record<string, BracketMatchup[]> = {};
  const finalFourMatchups: BracketMatchup[] = [];
  const championshipMatchup: BracketMatchup | undefined = matchups.find(
    (m) => m.round === 6
  );

  for (const m of matchups) {
    if (m.round >= 5) {
      if (m.round === 5) finalFourMatchups.push(m);
      continue;
    }
    if (!regionMatchups[m.region]) regionMatchups[m.region] = [];
    regionMatchups[m.region].push(m);
  }

  const regionNames = Object.keys(regionMatchups);
  const leftRegions = regionNames.slice(0, 2);
  const rightRegions = regionNames.slice(2, 4);

  // Mobile: tab-based region view
  const displayRegion = activeTab ?? regionNames[0];

  return (
    <div className="relative">
      {/* Mobile region tabs */}
      <div className="mb-4 flex gap-1 overflow-x-auto sm:hidden">
        {regionNames.map((name) => (
          <button
            key={name}
            onClick={() => setActiveTab(name)}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              displayRegion === name
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {name}
          </button>
        ))}
        <button
          onClick={() => setActiveTab("Final Four")}
          className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            displayRegion === "Final Four"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground"
          }`}
        >
          Final Four
        </button>
      </div>

      {/* Mobile: single region */}
      <div className="block sm:hidden">
        {displayRegion === "Final Four" ? (
          <div className="flex flex-col items-center gap-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
              Final Four
            </h3>
            {finalFourMatchups.map((m, i) => (
              <MatchupNode
                key={`ff-${i}`}
                teamA={m.teamA}
                teamB={m.teamB}
                winnerId={m.prediction.winner.team_id}
                confidence={m.prediction.confidence}
                onClick={() => setSelectedMatchup(m)}
              />
            ))}
            {championshipMatchup && (
              <>
                <h3 className="mt-2 text-xs font-bold uppercase tracking-wider text-primary">
                  Championship
                </h3>
                <MatchupNode
                  teamA={championshipMatchup.teamA}
                  teamB={championshipMatchup.teamB}
                  winnerId={championshipMatchup.prediction.winner.team_id}
                  confidence={championshipMatchup.prediction.confidence}
                  onClick={() => setSelectedMatchup(championshipMatchup)}
                />
              </>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Region
              name={displayRegion}
              matchups={regionMatchups[displayRegion] ?? []}
              onMatchupClick={setSelectedMatchup}
              side="left"
            />
          </div>
        )}
      </div>

      {/* Desktop: full bracket */}
      <div className="hidden sm:block">
        <div className="flex items-start justify-center gap-8 overflow-x-auto pb-4">
          {/* Left regions */}
          <div className="flex flex-col gap-8">
            {leftRegions.map((name) => (
              <Region
                key={name}
                name={name}
                matchups={regionMatchups[name]}
                onMatchupClick={setSelectedMatchup}
                side="left"
              />
            ))}
          </div>

          {/* Final Four + Championship center */}
          <div className="flex flex-col items-center gap-4 pt-20">
            <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
              Final Four
            </h3>
            {finalFourMatchups.map((m, i) => (
              <MatchupNode
                key={`ff-${i}`}
                teamA={m.teamA}
                teamB={m.teamB}
                winnerId={m.prediction.winner.team_id}
                confidence={m.prediction.confidence}
                onClick={() => setSelectedMatchup(m)}
              />
            ))}
            {championshipMatchup && (
              <>
                <div className="my-2 h-8 w-px bg-border" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
                  Championship
                </h3>
                <MatchupNode
                  teamA={championshipMatchup.teamA}
                  teamB={championshipMatchup.teamB}
                  winnerId={championshipMatchup.prediction.winner.team_id}
                  confidence={championshipMatchup.prediction.confidence}
                  onClick={() => setSelectedMatchup(championshipMatchup)}
                />
              </>
            )}
            {champion && (
              <div className="mt-4 glass-card p-3 text-center">
                <span className="text-[10px] uppercase tracking-wider text-primary">
                  Champion
                </span>
                <div className="text-sm font-bold">
                  {champion.team?.name ?? "TBD"}
                </div>
              </div>
            )}
          </div>

          {/* Right regions */}
          <div className="flex flex-col gap-8">
            {rightRegions.map((name) => (
              <Region
                key={name}
                name={name}
                matchups={regionMatchups[name]}
                onMatchupClick={setSelectedMatchup}
                side="right"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Slide-in matchup detail panel */}
      <AnimatePresence>
        {selectedMatchup && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black"
              onClick={() => setSelectedMatchup(null)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 z-50 h-full w-full max-w-lg overflow-y-auto bg-background p-6 shadow-2xl"
            >
              <button
                onClick={() => setSelectedMatchup(null)}
                className="absolute right-4 top-4 rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
              <MatchupCard
                teamA={selectedMatchup.teamA}
                teamB={selectedMatchup.teamB}
                prediction={selectedMatchup.prediction}
                round={selectedMatchup.round}
                region={selectedMatchup.region}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
