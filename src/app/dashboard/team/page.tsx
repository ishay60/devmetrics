"use client";

import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TeamVelocity } from "@/components/charts/TeamVelocity";
import { CycleTimeChart } from "@/components/charts/CycleTimeChart";
import { useTeamMetrics } from "@/hooks/useMetrics";
import { Loader2, AlertTriangle, Users } from "lucide-react";

export default function TeamDashboardPage() {
  const { data, isLoading } = useTeamMetrics();

  if (isLoading) {
    return (
      <div className="flex flex-col">
        <Header title="Team" />
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  const hasTeamData = data?.teamMembers && data.teamMembers.length > 0;

  return (
    <div className="flex flex-col">
      <Header title="Team" />
      <div className="flex-1 space-y-6 p-6">
        {/* Team Header */}
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
            <Users className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Team Analytics</h1>
            <p className="text-muted-foreground">
              {hasTeamData
                ? `${data.teamMembers.length} contributors across your repositories`
                : "Contributor metrics from your repositories"}
            </p>
          </div>
        </div>

        {!hasTeamData ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed">
            <Users className="h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No team data yet</h3>
            <p className="mt-2 text-center text-muted-foreground">
              Sync your repositories to see team analytics.
              <br />
              Contributors will appear based on commit and PR activity.
            </p>
          </div>
        ) : (
          <>
            {/* Team Velocity Chart */}
            <TeamVelocity
              data={data.teamMembers}
              title="Team Velocity (All Time)"
            />

            {/* Cycle Time and Review Load */}
            <div className="grid gap-6 lg:grid-cols-2">
              {data.cycleTime && data.cycleTime.length > 0 && (
                <CycleTimeChart data={data.cycleTime} title="Cycle Time Trend" />
              )}

              <Card>
                <CardHeader>
                  <CardTitle>Review Load</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {data.reviewLoad?.map((reviewer) => {
                      const maxReviews = Math.max(
                        ...data.reviewLoad.map((r) => r.count)
                      );
                      const percentage = (reviewer.count / maxReviews) * 100;

                      return (
                        <div key={reviewer.reviewer} className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-medium">
                              {reviewer.reviewer}
                            </span>
                            <span className="text-muted-foreground">
                              {reviewer.count} reviews
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full bg-primary transition-all"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                    {(!data.reviewLoad || data.reviewLoad.length === 0) && (
                      <p className="text-center text-muted-foreground">
                        No review data available
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Bus Factor Warnings */}
            {data.busFactorWarnings && data.busFactorWarnings.length > 0 && (
              <Card className="border-yellow-500/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-yellow-600 dark:text-yellow-500">
                    <AlertTriangle className="h-5 w-5" />
                    Bus Factor Warnings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-4 text-sm text-muted-foreground">
                    These repositories have a single contributor responsible for
                    more than 70% of commits. Consider spreading knowledge to
                    reduce risk.
                  </p>
                  <div className="space-y-3">
                    {data.busFactorWarnings.map((warning, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between rounded-lg border border-yellow-500/30 bg-yellow-50 p-3 dark:bg-yellow-900/10"
                      >
                        <div>
                          <p className="font-medium">{warning.repository}</p>
                          <p className="text-sm text-muted-foreground">
                            {warning.percentage}% of commits from{" "}
                            <span className="font-medium">
                              {warning.contributor}
                            </span>
                          </p>
                        </div>
                        <span className="rounded-full bg-yellow-100 px-3 py-1 text-sm font-medium text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-200">
                          High Risk
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Team Members Table */}
            <Card>
              <CardHeader>
                <CardTitle>All Contributors</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b text-left">
                        <th className="pb-3 font-medium">Contributor</th>
                        <th className="pb-3 text-right font-medium">Commits</th>
                        <th className="pb-3 text-right font-medium">PRs</th>
                        <th className="pb-3 text-right font-medium">Reviews</th>
                        <th className="pb-3 text-right font-medium">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.teamMembers.map((member) => (
                        <tr key={member.name} className="border-b last:border-0">
                          <td className="py-3 font-medium">{member.name}</td>
                          <td className="py-3 text-right text-muted-foreground">
                            {member.commits}
                          </td>
                          <td className="py-3 text-right text-muted-foreground">
                            {member.prs}
                          </td>
                          <td className="py-3 text-right text-muted-foreground">
                            {member.reviews}
                          </td>
                          <td className="py-3 text-right font-medium">
                            {member.commits + member.prs + member.reviews}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
