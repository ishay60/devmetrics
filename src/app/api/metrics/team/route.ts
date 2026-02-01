import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getTeamMetrics, getCycleTimeMetrics } from "@/lib/metrics";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [teamMembers, cycleTime] = await Promise.all([
      getTeamMetrics(session.user.id),
      getCycleTimeMetrics(session.user.id),
    ]);

    // Get review load by reviewer
    const repos = await prisma.repository.findMany({
      where: { userId: session.user.id },
      select: { id: true },
    });
    const repoIds = repos.map((r) => r.id);

    const reviewLoad = await prisma.review.groupBy({
      by: ["reviewerLogin"],
      where: {
        pullRequest: {
          repositoryId: { in: repoIds },
        },
        reviewerLogin: { not: null },
      },
      _count: true,
      orderBy: { _count: { reviewerLogin: "desc" } },
      take: 10,
    });

    // Calculate bus factor (find paths where one contributor has >70% of commits)
    const busFactorWarnings = await calculateBusFactor(repoIds);

    return NextResponse.json({
      teamMembers,
      cycleTime,
      reviewLoad: reviewLoad.map((r) => ({
        reviewer: r.reviewerLogin,
        count: r._count,
      })),
      busFactorWarnings,
    });
  } catch (error) {
    console.error("Error fetching team metrics:", error);
    return NextResponse.json(
      { error: "Failed to fetch team metrics" },
      { status: 500 }
    );
  }
}

async function calculateBusFactor(repoIds: string[]) {
  const warnings: Array<{
    repository: string;
    contributor: string;
    percentage: number;
  }> = [];

  for (const repoId of repoIds) {
    const repo = await prisma.repository.findUnique({
      where: { id: repoId },
      select: { name: true },
    });

    const commitsByAuthor = await prisma.commit.groupBy({
      by: ["authorLogin"],
      where: {
        repositoryId: repoId,
        authorLogin: { not: null },
      },
      _count: true,
    });

    const totalCommits = commitsByAuthor.reduce((sum, c) => sum + c._count, 0);

    for (const author of commitsByAuthor) {
      const percentage = (author._count / totalCommits) * 100;
      if (percentage >= 70 && author.authorLogin) {
        warnings.push({
          repository: repo?.name || repoId,
          contributor: author.authorLogin,
          percentage: Math.round(percentage),
        });
      }
    }
  }

  return warnings;
}
