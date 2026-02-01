"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface PersonalMetrics {
  contributions: Array<{ date: string; count: number }>;
  weeklyStats: {
    commits: number;
    prsMerged: number;
    reviews: number;
    linesAdded: number;
    linesRemoved: number;
  };
  prStats: {
    opened: number;
    merged: number;
    avgMergeTime: number;
  };
  commitTrend: Array<{ date: string; commits: number }>;
  languages: Array<{ language: string; percentage: number; color: string }>;
}

interface RepositoryMetrics {
  repository: {
    id: string;
    name: string;
    fullName: string;
    description: string | null;
    language: string | null;
    stargazersCount: number;
    forksCount: number;
    syncedAt: string | null;
  };
  health: {
    score: number;
    hasReadme: boolean;
    hasContributing: boolean;
    hasSecurityPolicy: boolean;
    daysSinceLastCommit: number;
    staleIssues: number;
    stalePRs: number;
    isActive: boolean;
  };
  stats: {
    totalCommits: number;
    totalPRs: number;
    totalIssues: number;
    openPRs: number;
    mergedPRs: number;
    openIssues: number;
    closedIssues: number;
  };
  commitTrend: Array<{ date: string; commits: number }>;
  contributors: Array<{ login: string; commits: number }>;
}

interface TeamMetrics {
  teamMembers: Array<{
    name: string;
    commits: number;
    prs: number;
    reviews: number;
  }>;
  cycleTime: Array<{
    week: string;
    prToReview: number;
    reviewToMerge: number;
    total: number;
  }>;
  reviewLoad: Array<{
    reviewer: string;
    count: number;
  }>;
  busFactorWarnings: Array<{
    repository: string;
    contributor: string;
    percentage: number;
  }>;
}

export function usePersonalMetrics() {
  return useQuery<PersonalMetrics>({
    queryKey: ["metrics", "personal"],
    queryFn: async () => {
      const res = await fetch("/api/metrics/personal");
      if (!res.ok) throw new Error("Failed to fetch personal metrics");
      return res.json();
    },
  });
}

export function useRepositoryMetrics(id: string) {
  return useQuery<RepositoryMetrics>({
    queryKey: ["metrics", "repository", id],
    queryFn: async () => {
      const res = await fetch(`/api/metrics/repository/${id}`);
      if (!res.ok) throw new Error("Failed to fetch repository metrics");
      return res.json();
    },
    enabled: !!id,
  });
}

export function useTeamMetrics() {
  return useQuery<TeamMetrics>({
    queryKey: ["metrics", "team"],
    queryFn: async () => {
      const res = await fetch("/api/metrics/team");
      if (!res.ok) throw new Error("Failed to fetch team metrics");
      return res.json();
    },
  });
}

export function useSyncRepositories() {
  const queryClient = useQueryClient();

  return useMutation<unknown, Error, string | undefined>({
    mutationFn: async (repositoryId?: string) => {
      const res = await fetch("/api/github/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repositoryId }),
      });
      if (!res.ok) throw new Error("Failed to sync");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["repositories"] });
      queryClient.invalidateQueries({ queryKey: ["metrics"] });
    },
  });
}
