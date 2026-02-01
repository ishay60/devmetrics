"use client";

import { useQuery } from "@tanstack/react-query";

interface Repository {
  id: string;
  name: string;
  fullName: string;
  description: string | null;
  language: string | null;
  stargazersCount: number;
  forksCount: number;
  openIssuesCount: number;
  lastCommitAt: string | null;
  syncedAt: string | null;
  stats: {
    commits: number;
    pullRequests: number;
    issues: number;
  };
}

export function useRepositories() {
  return useQuery<Repository[]>({
    queryKey: ["repositories"],
    queryFn: async () => {
      const res = await fetch("/api/repositories");
      if (!res.ok) throw new Error("Failed to fetch repositories");
      return res.json();
    },
  });
}

export function useRepository(id: string) {
  const { data: repositories, ...rest } = useRepositories();
  const repository = repositories?.find((r) => r.id === id);

  return {
    data: repository,
    ...rest,
  };
}
