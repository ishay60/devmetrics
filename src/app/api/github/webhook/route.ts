import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

const WEBHOOK_SECRET = process.env.GITHUB_WEBHOOK_SECRET;

function verifySignature(payload: string, signature: string): boolean {
  if (!WEBHOOK_SECRET) return false;

  const hmac = crypto.createHmac("sha256", WEBHOOK_SECRET);
  const digest = "sha256=" + hmac.update(payload).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest));
}

export async function POST(request: NextRequest) {
  try {
    const payload = await request.text();
    const signature = request.headers.get("x-hub-signature-256") || "";

    if (WEBHOOK_SECRET && !verifySignature(payload, signature)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const event = request.headers.get("x-github-event");
    const data = JSON.parse(payload);

    switch (event) {
      case "push":
        await handlePushEvent(data);
        break;
      case "pull_request":
        await handlePullRequestEvent(data);
        break;
      case "pull_request_review":
        await handleReviewEvent(data);
        break;
      case "issues":
        await handleIssueEvent(data);
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}

async function handlePushEvent(data: {
  repository: { id: number };
  commits: Array<{
    id: string;
    message: string;
    author: { username: string };
    timestamp: string;
  }>;
}) {
  const repo = await prisma.repository.findUnique({
    where: { githubId: data.repository.id },
  });

  if (!repo) return;

  for (const commit of data.commits) {
    await prisma.commit.upsert({
      where: { sha: commit.id },
      update: {},
      create: {
        sha: commit.id,
        message: commit.message.split("\n")[0].substring(0, 255),
        authorLogin: commit.author.username,
        repositoryId: repo.id,
        committedAt: new Date(commit.timestamp),
      },
    });
  }
}

async function handlePullRequestEvent(data: {
  action: string;
  repository: { id: number };
  pull_request: {
    number: number;
    title: string;
    state: string;
    user: { login: string };
    additions: number;
    deletions: number;
    created_at: string;
    merged_at: string | null;
    closed_at: string | null;
  };
}) {
  const repo = await prisma.repository.findUnique({
    where: { githubId: data.repository.id },
  });

  if (!repo) return;

  const pr = data.pull_request;
  const state = pr.merged_at ? "MERGED" : pr.state === "open" ? "OPEN" : "CLOSED";

  await prisma.pullRequest.upsert({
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
      authorLogin: pr.user.login,
      repositoryId: repo.id,
      additions: pr.additions,
      deletions: pr.deletions,
      createdAt: new Date(pr.created_at),
      mergedAt: pr.merged_at ? new Date(pr.merged_at) : null,
      closedAt: pr.closed_at ? new Date(pr.closed_at) : null,
    },
  });
}

async function handleReviewEvent(data: {
  repository: { id: number };
  pull_request: { number: number };
  review: {
    id: number;
    user: { login: string };
    state: string;
    body: string | null;
    submitted_at: string;
  };
}) {
  const repo = await prisma.repository.findUnique({
    where: { githubId: data.repository.id },
  });

  if (!repo) return;

  const pr = await prisma.pullRequest.findUnique({
    where: {
      repositoryId_number: {
        repositoryId: repo.id,
        number: data.pull_request.number,
      },
    },
  });

  if (!pr) return;

  const review = data.review;
  await prisma.review.upsert({
    where: { id: String(review.id) },
    update: {
      state: review.state as "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED" | "DISMISSED",
      body: review.body,
    },
    create: {
      id: String(review.id),
      pullRequestId: pr.id,
      reviewerLogin: review.user.login,
      state: review.state as "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED" | "DISMISSED",
      body: review.body,
      submittedAt: new Date(review.submitted_at),
    },
  });
}

async function handleIssueEvent(data: {
  action: string;
  repository: { id: number };
  issue: {
    number: number;
    title: string;
    state: string;
    user: { login: string };
    created_at: string;
    closed_at: string | null;
    pull_request?: object;
  };
}) {
  // Skip if this is a PR (issues API includes PRs)
  if (data.issue.pull_request) return;

  const repo = await prisma.repository.findUnique({
    where: { githubId: data.repository.id },
  });

  if (!repo) return;

  const issue = data.issue;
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
      authorLogin: issue.user.login,
      repositoryId: repo.id,
      createdAt: new Date(issue.created_at),
      closedAt: issue.closed_at ? new Date(issue.closed_at) : null,
    },
  });
}
