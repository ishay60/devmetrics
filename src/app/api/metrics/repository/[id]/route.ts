import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getRepositoryHealth } from "@/lib/metrics";
import { format, subDays } from "date-fns";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const repo = await prisma.repository.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            commits: true,
            pullRequests: true,
            issues: true,
          },
        },
      },
    });

    if (!repo) {
      return NextResponse.json({ error: "Repository not found" }, { status: 404 });
    }

    if (repo.userId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const health = await getRepositoryHealth(id);

    // Get commit trend for the repository
    const commits = await prisma.commit.findMany({
      where: {
        repositoryId: id,
        committedAt: { gte: subDays(new Date(), 30) },
      },
      select: { committedAt: true },
      orderBy: { committedAt: "asc" },
    });

    const commitsByDate = new Map<string, number>();
    commits.forEach((commit) => {
      const dateStr = format(commit.committedAt, "MMM d");
      commitsByDate.set(dateStr, (commitsByDate.get(dateStr) || 0) + 1);
    });

    const commitTrend = Array.from(commitsByDate.entries()).map(([date, count]) => ({
      date,
      commits: count,
    }));

    // Get PR stats
    const [openPRs, mergedPRs, openIssues, closedIssues] = await Promise.all([
      prisma.pullRequest.count({
        where: { repositoryId: id, state: "OPEN" },
      }),
      prisma.pullRequest.count({
        where: { repositoryId: id, state: "MERGED" },
      }),
      prisma.issue.count({
        where: { repositoryId: id, state: "OPEN" },
      }),
      prisma.issue.count({
        where: { repositoryId: id, state: "CLOSED" },
      }),
    ]);

    // Get top contributors
    const contributors = await prisma.commit.groupBy({
      by: ["authorLogin"],
      where: {
        repositoryId: id,
        authorLogin: { not: null },
      },
      _count: true,
      orderBy: { _count: { authorLogin: "desc" } },
      take: 5,
    });

    return NextResponse.json({
      repository: {
        id: repo.id,
        name: repo.name,
        fullName: repo.fullName,
        description: repo.description,
        language: repo.language,
        stargazersCount: repo.stargazersCount,
        forksCount: repo.forksCount,
        syncedAt: repo.syncedAt,
      },
      health,
      stats: {
        totalCommits: repo._count.commits,
        totalPRs: repo._count.pullRequests,
        totalIssues: repo._count.issues,
        openPRs,
        mergedPRs,
        openIssues,
        closedIssues,
      },
      commitTrend,
      contributors: contributors.map((c) => ({
        login: c.authorLogin,
        commits: c._count,
      })),
    });
  } catch (error) {
    console.error("Error fetching repository metrics:", error);
    return NextResponse.json(
      { error: "Failed to fetch repository metrics" },
      { status: 500 }
    );
  }
}
