import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const repositories = await prisma.repository.findMany({
      where: { userId: session.user.id },
      include: {
        commits: {
          orderBy: { committedAt: "desc" },
          take: 1,
          select: { committedAt: true },
        },
        _count: {
          select: {
            commits: true,
            pullRequests: true,
            issues: true,
          },
        },
      },
      orderBy: { syncedAt: "desc" },
    });

    return NextResponse.json(
      repositories.map((repo) => ({
        id: repo.id,
        name: repo.name,
        fullName: repo.fullName,
        description: repo.description,
        language: repo.language,
        stargazersCount: repo.stargazersCount,
        forksCount: repo.forksCount,
        openIssuesCount: repo.openIssuesCount,
        lastCommitAt: repo.commits[0]?.committedAt,
        syncedAt: repo.syncedAt,
        stats: repo._count,
      }))
    );
  } catch (error) {
    console.error("Error fetching repositories:", error);
    return NextResponse.json(
      { error: "Failed to fetch repositories" },
      { status: 500 }
    );
  }
}
