import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  getContributionHeatmap,
  getWeeklyStats,
  getPRStats,
  getCommitTrend,
  getLanguageBreakdown,
} from "@/lib/metrics";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("Fetching metrics for user:", session.user.id);

    const [contributions, weeklyStats, prStats, commitTrend, languages] =
      await Promise.all([
        getContributionHeatmap(session.user.id),
        getWeeklyStats(session.user.id),
        getPRStats(session.user.id),
        getCommitTrend(session.user.id),
        getLanguageBreakdown(session.user.id),
      ]);

    console.log("weeklyStats:", weeklyStats);
    console.log("contributions count:", contributions.length);

    return NextResponse.json({
      contributions,
      weeklyStats,
      prStats,
      commitTrend,
      languages,
    });
  } catch (error) {
    console.error("Error fetching personal metrics:", error);
    return NextResponse.json(
      { error: "Failed to fetch metrics" },
      { status: 500 }
    );
  }
}
