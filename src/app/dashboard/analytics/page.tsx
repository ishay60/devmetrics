"use client";

import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PRSizeDistribution } from "@/components/charts/PRSizeDistribution";
import { CycleTimeChart } from "@/components/charts/CycleTimeChart";
import { useAnalytics } from "@/hooks/useAnalytics";
import { Loader2, BarChart3, TrendingUp, Clock, GitPullRequest } from "lucide-react";
import { formatDuration } from "@/lib/utils";

export default function AnalyticsPage() {
  const { data, isLoading } = useAnalytics();

  if (isLoading) {
    return (
      <div className="flex flex-col">
        <Header title="Analytics" />
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <Header title="Analytics" />
      <div className="flex-1 space-y-6 p-6">
        {/* Analytics Header */}
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
            <BarChart3 className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Advanced Analytics</h1>
            <p className="text-muted-foreground">
              Deep insights into your development patterns
            </p>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Avg PR Size</CardTitle>
              <GitPullRequest className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {data?.avgPRSize?.toFixed(0) || 0} lines
              </div>
              <p className="text-xs text-muted-foreground">
                additions + deletions
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Avg Review Time</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatDuration(data?.avgReviewTime || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                PR open to first review
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Merge Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {data?.mergeRate?.toFixed(0) || 0}%
              </div>
              <p className="text-xs text-muted-foreground">
                PRs merged vs opened
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Cycle Time</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatDuration(data?.avgCycleTime || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                PR open to merge
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          <PRSizeDistribution
            data={data?.prSizeDistribution || []}
            title="PR Size Distribution"
          />

          {data?.cycleTimeTrend && data.cycleTimeTrend.length > 0 && (
            <CycleTimeChart
              data={data.cycleTimeTrend}
              title="Cycle Time Trend"
            />
          )}
        </div>

        {/* Productivity Insights */}
        <Card>
          <CardHeader>
            <CardTitle>Productivity Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="space-y-2">
                <h4 className="font-medium">Most Productive Day</h4>
                <p className="text-2xl font-bold text-primary">
                  {data?.mostProductiveDay || "—"}
                </p>
                <p className="text-sm text-muted-foreground">
                  Based on commit activity
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">Peak Hours</h4>
                <p className="text-2xl font-bold text-primary">
                  {data?.peakHours || "—"}
                </p>
                <p className="text-sm text-muted-foreground">
                  When you commit the most
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">Avg Commits/Day</h4>
                <p className="text-2xl font-bold text-primary">
                  {data?.avgCommitsPerDay?.toFixed(1) || "0"}
                </p>
                <p className="text-sm text-muted-foreground">
                  On active days
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Code Review Patterns */}
        <Card>
          <CardHeader>
            <CardTitle>Code Review Patterns</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h4 className="mb-4 font-medium">Review Response Time</h4>
                <div className="space-y-3">
                  {data?.reviewTimeBreakdown?.map((item) => (
                    <div key={item.label} className="flex items-center justify-between">
                      <span className="text-sm">{item.label}</span>
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full bg-primary"
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                        <span className="text-sm text-muted-foreground w-12 text-right">
                          {item.percentage}%
                        </span>
                      </div>
                    </div>
                  ))}
                  {(!data?.reviewTimeBreakdown || data.reviewTimeBreakdown.length === 0) && (
                    <p className="text-sm text-muted-foreground">No review data available</p>
                  )}
                </div>
              </div>

              <div>
                <h4 className="mb-4 font-medium">PR Lifecycle</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Open → First Review</span>
                    <span className="font-medium">
                      {formatDuration(data?.avgTimeToFirstReview || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">First Review → Approval</span>
                    <span className="font-medium">
                      {formatDuration(data?.avgTimeToApproval || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Approval → Merge</span>
                    <span className="font-medium">
                      {formatDuration(data?.avgTimeToMerge || 0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
