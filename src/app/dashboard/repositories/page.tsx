"use client";

import { Header } from "@/components/layout/Header";
import { RepoCard } from "@/components/dashboard/RepoCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRepositories } from "@/hooks/useRepositories";
import { useSyncRepositories } from "@/hooks/useMetrics";
import { RefreshCw, Loader2, Search, Folders } from "lucide-react";
import { useState } from "react";

export default function RepositoriesPage() {
  const { data: repositories, isLoading } = useRepositories();
  const syncMutation = useSyncRepositories();
  const [search, setSearch] = useState("");

  const filteredRepos = repositories?.filter(
    (repo) =>
      repo.name.toLowerCase().includes(search.toLowerCase()) ||
      repo.fullName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col">
      <Header title="Repositories" />
      <div className="flex-1 space-y-6 p-6">
        <div className="flex items-center justify-between">
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search repositories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button
            onClick={() => syncMutation.mutate(undefined)}
            disabled={syncMutation.isPending}
            variant="outline"
          >
            {syncMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            Sync Repositories
          </Button>
        </div>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : filteredRepos?.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center text-center">
            <Folders className="h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No repositories found</h3>
            <p className="mt-2 text-muted-foreground">
              {search
                ? "Try a different search term"
                : "Sync your GitHub repositories to get started"}
            </p>
            {!search && (
              <Button
                onClick={() => syncMutation.mutate(undefined)}
                className="mt-4"
                disabled={syncMutation.isPending}
              >
                {syncMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Sync Now
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredRepos?.map((repo) => (
              <RepoCard
                key={repo.id}
                id={repo.id}
                name={repo.name}
                fullName={repo.fullName}
                description={repo.description}
                language={repo.language}
                stargazersCount={repo.stargazersCount}
                forksCount={repo.forksCount}
                openIssuesCount={repo.openIssuesCount}
                lastCommitAt={repo.lastCommitAt ? new Date(repo.lastCommitAt) : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
