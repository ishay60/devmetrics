"use client";

import { useSession } from "next-auth/react";
import { Header } from "@/components/layout/Header";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ContributionHeatmap } from "@/components/charts/ContributionHeatmap";
import { CommitChart } from "@/components/charts/CommitChart";
import { LanguageBreakdown } from "@/components/charts/LanguageBreakdown";
import { usePersonalMetrics, useSyncRepositories } from "@/hooks/useMetrics";
import { formatNumber, formatDuration } from "@/lib/utils";
import {
  GitCommit,
  GitPullRequest,
  MessageSquare,
  Flame,
  RefreshCw,
  Loader2,
} from "lucide-react";

export default function DashboardPage() {
  const { data: session } = useSession();
  const { data: metrics, isLoading } = usePersonalMetrics();
  const syncMutation = useSyncRepositories();

  const handleSync = () => {
    syncMutation.mutate(undefined);
  };

  // Calculate streak (consecutive days with contributions)
  const calculateStreak = () => {
    if (!metrics?.contributions) return 0;
    const sorted = [...metrics.contributions].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < sorted.length; i++) {
      const date = new Date(sorted[i].date);
      date.setHours(0, 0, 0, 0);
      const expectedDate = new Date(today);
      expectedDate.setDate(expectedDate.getDate() - i);

      if (date.getTime() === expectedDate.getTime() && sorted[i].count > 0) {
        streak++;
      } else if (i === 0 && sorted[i].count === 0) {
        // Check if yesterday had contributions
        continue;
      } else {
        break;
      }
    }
    return streak;
  };

  const totalContributions =
    metrics?.contributions?.reduce((sum, c) => sum + c.count, 0) || 0;

  return (
    <div className="flex flex-col">
      <Header title="Dashboard" />
      <div className="flex-1 space-y-6 p-6">
        {/* User Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={session?.user?.image || ""} />
              <AvatarFallback className="text-xl">
                {session?.user?.name?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold">{session?.user?.name}</h1>
              <p className="text-muted-foreground">@{session?.user?.username}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 rounded-lg bg-orange-100 px-4 py-2 dark:bg-orange-900/30">
              <Flame className="h-5 w-5 text-orange-500" />
              <span className="font-semibold">{calculateStreak()} day streak</span>
            </div>
            <div className="rounded-lg bg-primary/10 px-4 py-2">
              <span className="font-semibold">
                {formatNumber(totalContributions)} contributions
              </span>
            </div>
            <Button
              onClick={handleSync}
              disabled={syncMutation.isPending}
              variant="outline"
            >
              {syncMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              <span className="ml-2">Sync</span>
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            {/* Contribution Heatmap */}
            <Card>
              <CardHeader>
                <CardTitle>Contribution Heatmap</CardTitle>
              </CardHeader>
              <CardContent>
                <ContributionHeatmap data={metrics?.contributions || []} />
              </CardContent>
            </Card>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Commits"
                value={metrics?.weeklyStats?.commits || 0}
                icon={GitCommit}
              />
              <StatCard
                title="PRs Merged"
                value={metrics?.weeklyStats?.prsMerged || 0}
                icon={GitPullRequest}
              />
              <StatCard
                title="Reviews Given"
                value={metrics?.weeklyStats?.reviews || 0}
                icon={MessageSquare}
              />
              <StatCard
                title="Avg Merge Time"
                value={formatDuration(metrics?.prStats?.avgMergeTime || 0)}
                description={`${metrics?.prStats?.merged || 0} PRs merged`}
              />
            </div>

            {/* Charts */}
            <div className="grid gap-6 lg:grid-cols-2">
              <CommitChart
                data={metrics?.commitTrend || []}
                title="Commit History"
              />
              <LanguageBreakdown
                data={metrics?.languages || []}
                title="Language Breakdown"
              />
            </div>

            {/* PR Stats */}
            <Card>
              <CardHeader>
                <CardTitle>PR Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">PRs Opened</p>
                    <p className="text-2xl font-bold">
                      {metrics?.prStats?.opened || 0}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">PRs Merged</p>
                    <p className="text-2xl font-bold">
                      {metrics?.prStats?.merged || 0}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">
                      Avg Merge Time
                    </p>
                    <p className="text-2xl font-bold">
                      {formatDuration(metrics?.prStats?.avgMergeTime || 0)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
