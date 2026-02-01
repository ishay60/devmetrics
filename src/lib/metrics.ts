import { prisma } from "@/lib/prisma";
import { subDays, startOfDay, format, differenceInHours } from "date-fns";

export interface RepositoryHealth {
  score: number;
  hasReadme: boolean;
  hasContributing: boolean;
  hasSecurityPolicy: boolean;
  daysSinceLastCommit: number;
  staleIssues: number;
  stalePRs: number;
  isActive: boolean;
}

export function calculateHealthScore(repo: {
  hasReadme: boolean;
  hasContributing: boolean;
  hasSecurityPolicy: boolean;
  daysSinceLastCommit: number;
  staleIssues: number;
  stalePRs: number;
}): number {
  let score = 100;

  // Activity (-20 if no commits in 30 days)
  if (repo.daysSinceLastCommit > 30) score -= 20;

  // Documentation (-10 if no README, -5 if no CONTRIBUTING)
  if (!repo.hasReadme) score -= 10;
  if (!repo.hasContributing) score -= 5;

  // Issues (-10 if >20 stale issues)
  if (repo.staleIssues > 20) score -= 10;

  // PRs (-15 if PRs older than 30 days)
  if (repo.stalePRs > 0) score -= Math.min(repo.stalePRs * 5, 15);

  // Security (-10 if no SECURITY.md)
  if (!repo.hasSecurityPolicy) score -= 10;

  return Math.max(score, 0);
}

export async function getContributionHeatmap(userId: string, weeks: number = 520) {
  // 520 weeks = 10 years - covers all historical data
  const startDate = startOfDay(subDays(new Date(), weeks * 7));

  const commits = await prisma.commit.findMany({
    where: {
      repository: {
        userId,
      },
      committedAt: {
        gte: startDate,
      },
    },
    select: {
      committedAt: true,
    },
  });

  const contributionMap = new Map<string, number>();

  commits.forEach((commit) => {
    const dateStr = format(commit.committedAt, "yyyy-MM-dd");
    contributionMap.set(dateStr, (contributionMap.get(dateStr) || 0) + 1);
  });

  return Array.from(contributionMap.entries()).map(([date, count]) => ({
    date,
    count,
  }));
}

export async function getWeeklyStats(userId: string) {
  const weekAgo = subDays(new Date(), 365 * 10); // 10 years - all-time stats

  const [commits, prs, reviews] = await Promise.all([
    prisma.commit.count({
      where: {
        repository: { userId },
        committedAt: { gte: weekAgo },
      },
    }),
    prisma.pullRequest.count({
      where: {
        repository: { userId },
        mergedAt: { gte: weekAgo },
      },
    }),
    prisma.review.count({
      where: {
        pullRequest: {
          repository: { userId },
        },
        submittedAt: { gte: weekAgo },
      },
    }),
  ]);

  const linesChanged = await prisma.commit.aggregate({
    where: {
      repository: { userId },
      committedAt: { gte: weekAgo },
    },
    _sum: {
      additions: true,
      deletions: true,
    },
  });

  return {
    commits,
    prsMerged: prs,
    reviews,
    linesAdded: linesChanged._sum.additions || 0,
    linesRemoved: linesChanged._sum.deletions || 0,
  };
}

export async function getPRStats(userId: string, days: number = 365 * 10) {
  const startDate = subDays(new Date(), days);

  const [opened, merged] = await Promise.all([
    prisma.pullRequest.count({
      where: {
        repository: { userId },
        createdAt: { gte: startDate },
      },
    }),
    prisma.pullRequest.findMany({
      where: {
        repository: { userId },
        mergedAt: { gte: startDate },
      },
      select: {
        createdAt: true,
        mergedAt: true,
      },
    }),
  ]);

  let avgMergeTime = 0;
  if (merged.length > 0) {
    const totalMergeTime = merged.reduce((acc, pr) => {
      if (pr.mergedAt) {
        return acc + differenceInHours(pr.mergedAt, pr.createdAt);
      }
      return acc;
    }, 0);
    avgMergeTime = totalMergeTime / merged.length;
  }

  return {
    opened,
    merged: merged.length,
    avgMergeTime,
  };
}

export async function getCommitTrend(userId: string, days: number = 365 * 10) {
  const startDate = subDays(new Date(), days);

  const commits = await prisma.commit.findMany({
    where: {
      repository: { userId },
      committedAt: { gte: startDate },
    },
    select: {
      committedAt: true,
    },
    orderBy: {
      committedAt: "asc",
    },
  });

  const commitsByDate = new Map<string, number>();

  commits.forEach((commit) => {
    const dateStr = format(commit.committedAt, "MMM d");
    commitsByDate.set(dateStr, (commitsByDate.get(dateStr) || 0) + 1);
  });

  return Array.from(commitsByDate.entries()).map(([date, count]) => ({
    date,
    commits: count,
  }));
}

export async function getLanguageBreakdown(userId: string) {
  const repos = await prisma.repository.findMany({
    where: { userId },
    select: {
      language: true,
      _count: {
        select: { commits: true },
      },
    },
  });

  const languageCommits = new Map<string, number>();
  let totalCommits = 0;

  repos.forEach((repo) => {
    if (repo.language) {
      const commits = repo._count.commits;
      languageCommits.set(
        repo.language,
        (languageCommits.get(repo.language) || 0) + commits
      );
      totalCommits += commits;
    }
  });

  const languageColors: Record<string, string> = {
    TypeScript: "#3178c6",
    JavaScript: "#f7df1e",
    Python: "#3572A5",
    Rust: "#dea584",
    Go: "#00ADD8",
    Java: "#b07219",
    Ruby: "#701516",
    PHP: "#4F5D95",
    "C++": "#f34b7d",
    C: "#555555",
    "C#": "#178600",
    Swift: "#ffac45",
    Kotlin: "#A97BFF",
  };

  return Array.from(languageCommits.entries())
    .map(([language, commits]) => ({
      language,
      percentage: totalCommits > 0 ? (commits / totalCommits) * 100 : 0,
      color: languageColors[language] || "#6e7681",
    }))
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 6);
}

export async function getRepositoryHealth(repositoryId: string): Promise<RepositoryHealth> {
  const repo = await prisma.repository.findUnique({
    where: { id: repositoryId },
    include: {
      commits: {
        orderBy: { committedAt: "desc" },
        take: 1,
      },
      pullRequests: {
        where: {
          state: "OPEN",
          createdAt: {
            lt: subDays(new Date(), 30),
          },
        },
      },
      issues: {
        where: {
          state: "OPEN",
          createdAt: {
            lt: subDays(new Date(), 30),
          },
        },
      },
    },
  });

  if (!repo) {
    throw new Error("Repository not found");
  }

  const lastCommit = repo.commits[0];
  const daysSinceLastCommit = lastCommit
    ? Math.floor(
        (Date.now() - lastCommit.committedAt.getTime()) / (1000 * 60 * 60 * 24)
      )
    : 999;

  const healthData = {
    hasReadme: repo.hasReadme,
    hasContributing: repo.hasContributing,
    hasSecurityPolicy: repo.hasSecurityPolicy,
    daysSinceLastCommit,
    staleIssues: repo.issues.length,
    stalePRs: repo.pullRequests.length,
  };

  return {
    ...healthData,
    score: calculateHealthScore(healthData),
    isActive: daysSinceLastCommit <= 30,
  };
}

export async function getCycleTimeMetrics(userId: string, weeks: number = 12) {
  const startDate = subDays(new Date(), weeks * 7);

  const prs = await prisma.pullRequest.findMany({
    where: {
      repository: { userId },
      mergedAt: { gte: startDate },
    },
    include: {
      reviews: {
        orderBy: { submittedAt: "asc" },
        take: 1,
      },
    },
  });

  // Group by week and calculate averages
  const weeklyData = new Map<
    string,
    { prToReview: number[]; reviewToMerge: number[]; total: number[] }
  >();

  prs.forEach((pr) => {
    if (!pr.mergedAt) return;

    const weekStr = format(pr.createdAt, "MMM d");
    if (!weeklyData.has(weekStr)) {
      weeklyData.set(weekStr, { prToReview: [], reviewToMerge: [], total: [] });
    }

    const data = weeklyData.get(weekStr)!;
    const firstReview = pr.reviews[0];

    if (firstReview) {
      const prToReview = differenceInHours(firstReview.submittedAt, pr.createdAt);
      const reviewToMerge = differenceInHours(pr.mergedAt, firstReview.submittedAt);
      const total = differenceInHours(pr.mergedAt, pr.createdAt);

      data.prToReview.push(prToReview);
      data.reviewToMerge.push(reviewToMerge);
      data.total.push(total);
    }
  });

  const avg = (arr: number[]) =>
    arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

  return Array.from(weeklyData.entries()).map(([week, data]) => ({
    week,
    prToReview: avg(data.prToReview),
    reviewToMerge: avg(data.reviewToMerge),
    total: avg(data.total),
  }));
}

export async function getTeamMetrics(userId: string) {
  const repos = await prisma.repository.findMany({
    where: { userId },
    select: { id: true },
  });

  const repoIds = repos.map((r) => r.id);

  const [commitsByAuthor, prsByAuthor, reviewsByReviewer] = await Promise.all([
    prisma.commit.groupBy({
      by: ["authorLogin"],
      where: {
        repositoryId: { in: repoIds },
        authorLogin: { not: null },
      },
      _count: true,
    }),
    prisma.pullRequest.groupBy({
      by: ["authorLogin"],
      where: {
        repositoryId: { in: repoIds },
        authorLogin: { not: null },
      },
      _count: true,
    }),
    prisma.review.groupBy({
      by: ["reviewerLogin"],
      where: {
        pullRequest: {
          repositoryId: { in: repoIds },
        },
        reviewerLogin: { not: null },
      },
      _count: true,
    }),
  ]);

  const teamMembers = new Map<
    string,
    { commits: number; prs: number; reviews: number }
  >();

  commitsByAuthor.forEach((c) => {
    if (c.authorLogin) {
      if (!teamMembers.has(c.authorLogin)) {
        teamMembers.set(c.authorLogin, { commits: 0, prs: 0, reviews: 0 });
      }
      teamMembers.get(c.authorLogin)!.commits = c._count;
    }
  });

  prsByAuthor.forEach((p) => {
    if (p.authorLogin) {
      if (!teamMembers.has(p.authorLogin)) {
        teamMembers.set(p.authorLogin, { commits: 0, prs: 0, reviews: 0 });
      }
      teamMembers.get(p.authorLogin)!.prs = p._count;
    }
  });

  reviewsByReviewer.forEach((r) => {
    if (r.reviewerLogin) {
      if (!teamMembers.has(r.reviewerLogin)) {
        teamMembers.set(r.reviewerLogin, { commits: 0, prs: 0, reviews: 0 });
      }
      teamMembers.get(r.reviewerLogin)!.reviews = r._count;
    }
  });

  return Array.from(teamMembers.entries())
    .map(([name, stats]) => ({
      name,
      ...stats,
    }))
    .sort((a, b) => b.commits + b.prs + b.reviews - (a.commits + a.prs + a.reviews))
    .slice(0, 10);
}
