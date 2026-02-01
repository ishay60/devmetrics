"use client";

import { useQuery } from "@tanstack/react-query";

interface AnalyticsData {
  avgPRSize: number;
  avgReviewTime: number;
  avgCycleTime: number;
  mergeRate: number;
  prSizeDistribution: Array<{ size: string; count: number }>;
  cycleTimeTrend: Array<{
    week: string;
    prToReview: number;
    reviewToMerge: number;
    total: number;
  }>;
  mostProductiveDay: string;
  peakHours: string;
  avgCommitsPerDay: number;
  reviewTimeBreakdown: Array<{ label: string; percentage: number }>;
  avgTimeToFirstReview: number;
  avgTimeToApproval: number;
  avgTimeToMerge: number;
}

export function useAnalytics() {
  return useQuery<AnalyticsData>({
    queryKey: ["analytics"],
    queryFn: async () => {
      const res = await fetch("/api/metrics/analytics");
      if (!res.ok) throw new Error("Failed to fetch analytics");
      return res.json();
    },
  });
}
