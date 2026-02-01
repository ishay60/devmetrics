import { prisma } from "@/lib/prisma";

const GITHUB_API_URL = "https://api.github.com";

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  pushed_at: string;
}

interface GitHubCommit {
  sha: string;
  commit: {
    message: string;
    author: {
      date: string;
    };
  };
  author: {
    login: string;
  } | null;
  stats?: {
    additions: number;
    deletions: number;
  };
}

interface GitHubPullRequest {
  id: number;
  number: number;
  title: string;
  state: string;
  user: {
    login: string;
  } | null;
  additions: number;
  deletions: number;
  created_at: string;
  merged_at: string | null;
  closed_at: string | null;
}

interface GitHubReview {
  id: number;
  user: {
    login: string;
  } | null;
  state: string;
  body: string | null;
  submitted_at: string;
}

interface GitHubIssue {
  id: number;
  number: number;
  title: string;
  state: string;
  user: {
    login: string;
  } | null;
  created_at: string;
  closed_at: string | null;
  pull_request?: object;
}

export class GitHubClient {
  private accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  private async fetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${GITHUB_API_URL}${endpoint}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        Accept: "application/vnd.github.v3+json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  async getRepositories(): Promise<GitHubRepo[]> {
    const repos: GitHubRepo[] = [];
    let page = 1;
    const perPage = 100;

    while (true) {
      const pageRepos = await this.fetch<GitHubRepo[]>(
        `/user/repos?per_page=${perPage}&page=${page}&sort=pushed`
      );
      repos.push(...pageRepos);
      if (pageRepos.length < perPage) break;
      page++;
    }

    return repos;
  }

  async getRepositoryCommits(
    owner: string,
    repo: string,
    since?: Date
  ): Promise<GitHubCommit[]> {
    const commits: GitHubCommit[] = [];
    let page = 1;
    const perPage = 100;
    const sinceParam = since ? `&since=${since.toISOString()}` : "";

    while (true) {
      try {
        const pageCommits = await this.fetch<GitHubCommit[]>(
          `/repos/${owner}/${repo}/commits?per_page=${perPage}&page=${page}${sinceParam}`
        );
        commits.push(...pageCommits);
        if (pageCommits.length < perPage) break;
        page++;
        if (page > 10) break; // Limit to 1000 commits
      } catch {
        break;
      }
    }

    return commits;
  }

  async getRepositoryPullRequests(
    owner: string,
    repo: string,
    state: "open" | "closed" | "all" = "all"
  ): Promise<GitHubPullRequest[]> {
    const prs: GitHubPullRequest[] = [];
    let page = 1;
    const perPage = 100;

    while (true) {
      try {
        const pagePRs = await this.fetch<GitHubPullRequest[]>(
          `/repos/${owner}/${repo}/pulls?state=${state}&per_page=${perPage}&page=${page}`
        );
        prs.push(...pagePRs);
        if (pagePRs.length < perPage) break;
        page++;
        if (page > 5) break;
      } catch {
        break;
      }
    }

    return prs;
  }

  async getPullRequestReviews(
    owner: string,
    repo: string,
    prNumber: number
  ): Promise<GitHubReview[]> {
    return this.fetch<GitHubReview[]>(
      `/repos/${owner}/${repo}/pulls/${prNumber}/reviews`
    );
  }

  async getRepositoryIssues(
    owner: string,
    repo: string,
    state: "open" | "closed" | "all" = "all"
  ): Promise<GitHubIssue[]> {
    const issues: GitHubIssue[] = [];
    let page = 1;
    const perPage = 100;

    while (true) {
      try {
        const pageIssues = await this.fetch<GitHubIssue[]>(
          `/repos/${owner}/${repo}/issues?state=${state}&per_page=${perPage}&page=${page}`
        );
        // Filter out pull requests (they come through issues API too)
        const pureIssues = pageIssues.filter((issue) => !issue.pull_request);
        issues.push(...pureIssues);
        if (pageIssues.length < perPage) break;
        page++;
        if (page > 5) break;
      } catch {
        break;
      }
    }

    return issues;
  }

  async checkRepoFiles(
    owner: string,
    repo: string
  ): Promise<{
    hasReadme: boolean;
    hasContributing: boolean;
    hasSecurityPolicy: boolean;
  }> {
    const checkFile = async (path: string): Promise<boolean> => {
      try {
        await this.fetch(`/repos/${owner}/${repo}/contents/${path}`);
        return true;
      } catch {
        return false;
      }
    };

    const [hasReadme, hasContributing, hasSecurityPolicy] = await Promise.all([
      checkFile("README.md"),
      checkFile("CONTRIBUTING.md"),
      checkFile("SECURITY.md"),
    ]);

    return { hasReadme, hasContributing, hasSecurityPolicy };
  }
}

export async function syncUserRepositories(userId: string, accessToken: string) {
  const client = new GitHubClient(accessToken);
  const repos = await client.getRepositories();

  for (const repo of repos) {
    await prisma.repository.upsert({
      where: { githubId: repo.id },
      update: {
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description,
        language: repo.language,
        stargazersCount: repo.stargazers_count,
        forksCount: repo.forks_count,
        openIssuesCount: repo.open_issues_count,
        syncedAt: new Date(),
      },
      create: {
        githubId: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description,
        language: repo.language,
        stargazersCount: repo.stargazers_count,
        forksCount: repo.forks_count,
        openIssuesCount: repo.open_issues_count,
        userId,
        syncedAt: new Date(),
      },
    });
  }

  return repos.length;
}

export async function syncRepositoryData(
  repositoryId: string,
  accessToken: string
) {
  const repo = await prisma.repository.findUnique({
    where: { id: repositoryId },
  });

  if (!repo) throw new Error("Repository not found");

  const client = new GitHubClient(accessToken);
  const [owner, repoName] = repo.fullName.split("/");

  // Sync commits
  const commits = await client.getRepositoryCommits(owner, repoName);
  for (const commit of commits) {
    await prisma.commit.upsert({
      where: { sha: commit.sha },
      update: {},
      create: {
        sha: commit.sha,
        message: commit.commit.message.split("\n")[0].substring(0, 255),
        authorLogin: commit.author?.login,
        repositoryId: repo.id,
        additions: commit.stats?.additions || 0,
        deletions: commit.stats?.deletions || 0,
        committedAt: new Date(commit.commit.author.date),
      },
    });
  }

  // Sync PRs
  const prs = await client.getRepositoryPullRequests(owner, repoName);
  for (const pr of prs) {
    const state =
      pr.merged_at ? "MERGED" : pr.state === "open" ? "OPEN" : "CLOSED";

    const savedPR = await prisma.pullRequest.upsert({
      where: {
        repositoryId_number: {
          repositoryId: repo.id,
          number: pr.number,
        },
      },
      update: {
        title: pr.title,
        state,
        additions: pr.additions,
        deletions: pr.deletions,
        mergedAt: pr.merged_at ? new Date(pr.merged_at) : null,
        closedAt: pr.closed_at ? new Date(pr.closed_at) : null,
      },
      create: {
        number: pr.number,
        title: pr.title,
        state,
        authorLogin: pr.user?.login,
        repositoryId: repo.id,
        additions: pr.additions,
        deletions: pr.deletions,
        createdAt: new Date(pr.created_at),
        mergedAt: pr.merged_at ? new Date(pr.merged_at) : null,
        closedAt: pr.closed_at ? new Date(pr.closed_at) : null,
      },
    });

    // Sync reviews
    const reviews = await client.getPullRequestReviews(owner, repoName, pr.number);
    for (const review of reviews) {
      await prisma.review.upsert({
        where: {
          id: String(review.id),
        },
        update: {
          state: review.state as "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED" | "DISMISSED",
          body: review.body,
        },
        create: {
          id: String(review.id),
          pullRequestId: savedPR.id,
          reviewerLogin: review.user?.login,
          state: review.state as "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED" | "DISMISSED",
          body: review.body,
          submittedAt: new Date(review.submitted_at),
        },
      });
    }
  }

  // Sync issues
  const issues = await client.getRepositoryIssues(owner, repoName);
  for (const issue of issues) {
    await prisma.issue.upsert({
      where: {
        repositoryId_number: {
          repositoryId: repo.id,
          number: issue.number,
        },
      },
      update: {
        title: issue.title,
        state: issue.state === "open" ? "OPEN" : "CLOSED",
        closedAt: issue.closed_at ? new Date(issue.closed_at) : null,
      },
      create: {
        number: issue.number,
        title: issue.title,
        state: issue.state === "open" ? "OPEN" : "CLOSED",
        authorLogin: issue.user?.login,
        repositoryId: repo.id,
        createdAt: new Date(issue.created_at),
        closedAt: issue.closed_at ? new Date(issue.closed_at) : null,
      },
    });
  }

  // Check repo files
  const repoFiles = await client.checkRepoFiles(owner, repoName);
  await prisma.repository.update({
    where: { id: repo.id },
    data: {
      ...repoFiles,
      syncedAt: new Date(),
    },
  });

  return {
    commits: commits.length,
    prs: prs.length,
    issues: issues.length,
  };
}
