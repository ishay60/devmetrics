export interface User {
  id: string;
  githubId: string;
  username: string;
  name: string | null;
  avatarUrl: string | null;
}

export interface Repository {
  id: string;
  githubId: number;
  name: string;
  fullName: string;
  description: string | null;
  userId: string;
  language: string | null;
  stargazersCount: number;
  forksCount: number;
  openIssuesCount: number;
  syncedAt: Date | null;
  createdAt: Date;
}

export interface Commit {
  id: string;
  sha: string;
  message: string;
  authorId: string | null;
  repositoryId: string;
  additions: number;
  deletions: number;
  committedAt: Date;
}

export interface PullRequest {
  id: string;
  number: number;
  title: string;
  state: PRState;
  authorId: string | null;
  repositoryId: string;
  additions: number;
  deletions: number;
  createdAt: Date;
  mergedAt: Date | null;
  closedAt: Date | null;
}

export type PRState = "OPEN" | "CLOSED" | "MERGED";

export interface Review {
  id: string;
  pullRequestId: string;
  reviewerId: string | null;
  state: ReviewState;
  submittedAt: Date;
}

export type ReviewState = "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED" | "DISMISSED";

export interface Issue {
  id: string;
  number: number;
  title: string;
  state: "OPEN" | "CLOSED";
  authorId: string | null;
  repositoryId: string;
  createdAt: Date;
  closedAt: Date | null;
}

export interface UserMetrics {
  id: string;
  userId: string;
  date: Date;
  commits: number;
  prsOpened: number;
  prsMerged: number;
  reviewsGiven: number;
  linesAdded: number;
  linesRemoved: number;
}

export interface CycleTime {
  issueToFirstCommit: number;
  firstCommitToPR: number;
  prToFirstReview: number;
  firstReviewToMerge: number;
  total: number;
}

export interface ReviewStats {
  reviewsGiven: number;
  reviewsReceived: number;
  avgReviewTime: number;
  avgTurnaroundTime: number;
  approvalRate: number;
  commentsPerReview: number;
}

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

export interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

export interface WeeklyStats {
  commits: number;
  prsMerged: number;
  reviews: number;
  linesAdded: number;
  linesRemoved: number;
}

export interface PRStats {
  opened: number;
  merged: number;
  avgMergeTime: number;
}

export interface LanguageBreakdown {
  language: string;
  percentage: number;
  color: string;
}

export interface TeamMember {
  id: string;
  username: string;
  name: string | null;
  avatarUrl: string | null;
  commits: number;
  prsOpened: number;
  reviewsGiven: number;
}

export interface BusFactorWarning {
  path: string;
  contributor: string;
  percentage: number;
}
