import type { Metadata } from "next";
import { LeaderboardView } from "@/features/leaderboard/components/leaderboard-view";

export const metadata: Metadata = { title: "Leaderboard" };

export default function Page() {
  return <LeaderboardView />;
}
