"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CommitChart } from "@/components/charts/CommitChart";
import { useRepositoryMetrics, useSyncRepositories } from "@/hooks/useMetrics";
import { formatNumber, getRelativeTime } from "@/lib/utils";
import {
  ArrowLeft,
  Star,
  GitFork,
  GitPullRequest,
  CircleDot,
  RefreshCw,
  Loader2,
  Check,
  X,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";

export default function RepositoryDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { data, isLoading } = useRepositoryMetrics(id);
  const syncMutation = useSyncRepositories();

  const handleSync = () => {
    syncMutation.mutate(id);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col">
        <Header title="Repository" />
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col">
        <Header title="Repository" />
        <div className="flex h-64 flex-col items-center justify-center">
          <p className="text-muted-foreground">Repository not found</p>
          <Link href="/dashboard/repositories">
            <Button className="mt-4" variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Repositories
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const { repository, health, stats, commitTrend, contributors } = data;

  return (
    <div className="flex flex-col">
      <Header title={repository.name} />
      <div className="flex-1 space-y-6 p-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <Link
              href="/dashboard/repositories"
              className="mb-2 inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="mr-1 h-4 w-4" />
              Back to Repositories
            </Link>
            <h1 className="text-2xl font-bold">{repository.fullName}</h1>
            {repository.description && (
              <p className="mt-1 text-muted-foreground">
                {repository.description}
              </p>
            )}
            <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4" />
                {formatNumber(repository.stargazersCount)}
              </span>
              <span className="flex items-center gap-1">
                <GitFork className="h-4 w-4" />
                {formatNumber(repository.forksCount)}
              </span>
              {repository.language && (
                <span className="rounded bg-muted px-2 py-0.5">
                  {repository.language}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={`https://github.com/${repository.fullName}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline">
                <ExternalLink className="mr-2 h-4 w-4" />
                View on GitHub
              </Button>
            </a>
            <Button
              onClick={handleSync}
              disabled={syncMutation.isPending}
              variant="outline"
            >
              {syncMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="mr-2 h-4 w-4" />
              )}
              Sync
            </Button>
          </div>
        </div>

        {/* Health Score */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Health Score</span>
              <span className="text-3xl font-bold">{health.score}/100</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress value={health.score} className="h-3" />
            <div className="grid gap-4 md:grid-cols-3">
              <HealthIndicator
                label="README.md"
                status={health.hasReadme}
                type="check"
              />
              <HealthIndicator
                label="CONTRIBUTING.md"
                status={health.hasContributing}
                type="check"
              />
              <HealthIndicator
                label="SECURITY.md"
                status={health.hasSecurityPolicy}
                type="check"
              />
              <HealthIndicator
                label="Active Development"
                status={health.isActive}
                description={
                  health.isActive
                    ? "Recent commits"
                    : `${health.daysSinceLastCommit} days since last commit`
                }
                type={health.isActive ? "check" : "warning"}
              />
              <HealthIndicator
                label="Stale PRs"
                status={health.stalePRs === 0}
                description={
                  health.stalePRs > 0
                    ? `${health.stalePRs} PRs older than 30 days`
                    : "No stale PRs"
                }
                type={health.stalePRs === 0 ? "check" : "warning"}
              />
              <HealthIndicator
                label="Stale Issues"
                status={health.staleIssues <= 20}
                description={
                  health.staleIssues > 20
                    ? `${health.staleIssues} stale issues`
                    : "Issue backlog under control"
                }
                type={health.staleIssues <= 20 ? "check" : "warning"}
              />
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground">Total Commits</p>
              <p className="mt-1 text-2xl font-bold">{stats.totalCommits}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2">
                <GitPullRequest className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Pull Requests</p>
              </div>
              <p className="mt-1 text-2xl font-bold">{stats.totalPRs}</p>
              <p className="text-sm text-muted-foreground">
                {stats.openPRs} open, {stats.mergedPRs} merged
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-2">
                <CircleDot className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Issues</p>
              </div>
              <p className="mt-1 text-2xl font-bold">{stats.totalIssues}</p>
              <p className="text-sm text-muted-foreground">
                {stats.openIssues} open, {stats.closedIssues} closed
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground">Last Synced</p>
              <p className="mt-1 text-lg font-semibold">
                {repository.syncedAt
                  ? getRelativeTime(new Date(repository.syncedAt))
                  : "Never"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts and Contributors */}
        <div className="grid gap-6 lg:grid-cols-2">
          <CommitChart data={commitTrend} title="Commits (Last 30 Days)" />

          <Card>
            <CardHeader>
              <CardTitle>Top Contributors</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {contributors.map((contributor, index) => (
                  <div
                    key={contributor.login}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-medium">
                        {index + 1}
                      </span>
                      <span className="font-medium">{contributor.login}</span>
                    </div>
                    <span className="text-muted-foreground">
                      {contributor.commits} commits
                    </span>
                  </div>
                ))}
                {contributors.length === 0 && (
                  <p className="text-center text-muted-foreground">
                    No contributor data available
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function HealthIndicator({
  label,
  status,
  description,
  type = "check",
}: {
  label: string;
  status: boolean;
  description?: string;
  type?: "check" | "warning";
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border p-3">
      {status ? (
        type === "check" ? (
          <Check className="h-5 w-5 text-green-500" />
        ) : (
          <Check className="h-5 w-5 text-green-500" />
        )
      ) : type === "warning" ? (
        <AlertTriangle className="h-5 w-5 text-yellow-500" />
      ) : (
        <X className="h-5 w-5 text-red-500" />
      )}
      <div>
        <p className="font-medium">{label}</p>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
    </div>
  );
}
