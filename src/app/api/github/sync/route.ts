import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { syncUserRepositories, syncRepositoryData } from "@/lib/github";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const account = await prisma.account.findFirst({
      where: {
        userId: session.user.id,
        provider: "github",
      },
    });

    if (!account?.access_token) {
      return NextResponse.json(
        { error: "GitHub account not connected" },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { repositoryId } = body;

    if (repositoryId) {
      // Sync specific repository
      const result = await syncRepositoryData(repositoryId, account.access_token);
      return NextResponse.json({
        message: "Repository synced successfully",
        ...result,
      });
    } else {
      // Sync all repositories
      const repoCount = await syncUserRepositories(
        session.user.id,
        account.access_token
      );

      // Also sync commit data from top 10 most recent repos
      const recentRepos = await prisma.repository.findMany({
        where: { userId: session.user.id },
        orderBy: { updatedAt: "desc" },
        take: 10,
        select: { id: true },
      });

      let syncedRepos = 0;
      for (const repo of recentRepos) {
        try {
          await syncRepositoryData(repo.id, account.access_token);
          syncedRepos++;
        } catch (e) {
          console.error(`Failed to sync repo ${repo.id}:`, e);
        }
      }

      return NextResponse.json({
        message: "Repositories synced successfully",
        count: repoCount,
        syncedWithData: syncedRepos,
      });
    }
  } catch (error) {
    console.error("Sync error:", error);
    return NextResponse.json(
      { error: "Failed to sync" },
      { status: 500 }
    );
  }
}
