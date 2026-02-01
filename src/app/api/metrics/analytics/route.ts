import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCycleTimeMetrics } from "@/lib/metrics";
import { differenceInHours, format, getDay, getHours } from "date-fns";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get all repos for user
    const repos = await prisma.repository.findMany({
      where: { userId },
      select: { id: true },
    });
    const repoIds = repos.map((r) => r.id);

    // Get PR stats
    const prs = await prisma.pullRequest.findMany({
      where: { repositoryId: { in: repoIds } },
      include: {
        reviews: {
          orderBy: { submittedAt: "asc" },
          take: 1,
        },
      },
    });

    // Calculate PR size distribution
    const sizeRanges = [
      { label: "XS (1-10)", min: 1, max: 10 },
      { label: "S (11-50)", min: 11, max: 50 },
      { label: "M (51-200)", min: 51, max: 200 },
      { label: "L (201-500)", min: 201, max: 500 },
      { label: "XL (500+)", min: 501, max: Infinity },
    ];

    const prSizeDistribution = sizeRanges.map((range) => ({
      size: range.label,
      count: prs.filter((pr) => {
        const size = pr.additions + pr.deletions;
        return size >= range.min && size <= range.max;
      }).length,
    }));

    // Calculate averages
    const totalPRSize = prs.reduce((sum, pr) => sum + pr.additions + pr.deletions, 0);
    const avgPRSize = prs.length > 0 ? totalPRSize / prs.length : 0;

    const mergedPRs = prs.filter((pr) => pr.mergedAt);
    const mergeRate = prs.length > 0 ? (mergedPRs.length / prs.length) * 100 : 0;

    // Calculate review times
    let totalReviewTime = 0;
    let totalCycleTime = 0;
    let reviewTimeCount = 0;
    let cycleTimeCount = 0;

    const reviewTimes: number[] = [];

    prs.forEach((pr) => {
      if (pr.reviews.length > 0) {
        const firstReview = pr.reviews[0];
        const reviewTime = differenceInHours(firstReview.submittedAt, pr.createdAt);
        totalReviewTime += reviewTime;
        reviewTimeCount++;
        reviewTimes.push(reviewTime);
      }
      if (pr.mergedAt) {
        const cycleTime = differenceInHours(pr.mergedAt, pr.createdAt);
        totalCycleTime += cycleTime;
        cycleTimeCount++;
      }
    });

    const avgReviewTime = reviewTimeCount > 0 ? totalReviewTime / reviewTimeCount : 0;
    const avgCycleTime = cycleTimeCount > 0 ? totalCycleTime / cycleTimeCount : 0;

    // Review time breakdown
    const reviewTimeBreakdown = [
      { label: "< 1 hour", percentage: 0 },
      { label: "1-4 hours", percentage: 0 },
      { label: "4-24 hours", percentage: 0 },
      { label: "> 24 hours", percentage: 0 },
    ];

    if (reviewTimes.length > 0) {
      reviewTimeBreakdown[0].percentage = Math.round(
        (reviewTimes.filter((t) => t < 1).length / reviewTimes.length) * 100
      );
      reviewTimeBreakdown[1].percentage = Math.round(
        (reviewTimes.filter((t) => t >= 1 && t < 4).length / reviewTimes.length) * 100
      );
      reviewTimeBreakdown[2].percentage = Math.round(
        (reviewTimes.filter((t) => t >= 4 && t < 24).length / reviewTimes.length) * 100
      );
      reviewTimeBreakdown[3].percentage = Math.round(
        (reviewTimes.filter((t) => t >= 24).length / reviewTimes.length) * 100
      );
    }

    // Get commit patterns
    const commits = await prisma.commit.findMany({
      where: { repositoryId: { in: repoIds } },
      select: { committedAt: true },
    });

    // Most productive day
    const dayCount: Record<string, number> = {
      Sunday: 0,
      Monday: 0,
      Tuesday: 0,
      Wednesday: 0,
      Thursday: 0,
      Friday: 0,
      Saturday: 0,
    };
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    commits.forEach((commit) => {
      const day = getDay(commit.committedAt);
      dayCount[dayNames[day]]++;
    });

    const mostProductiveDay = Object.entries(dayCount).reduce(
      (max, [day, count]) => (count > max.count ? { day, count } : max),
      { day: "—", count: 0 }
    ).day;

    // Peak hours
    const hourCount: Record<number, number> = {};
    commits.forEach((commit) => {
      const hour = getHours(commit.committedAt);
      hourCount[hour] = (hourCount[hour] || 0) + 1;
    });

    const sortedHours = Object.entries(hourCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 2);

    const peakHours = sortedHours.length > 0
      ? sortedHours.map(([h]) => `${h}:00`).join("-")
      : "—";

    // Avg commits per day (on active days)
    const commitDates = new Set(
      commits.map((c) => format(c.committedAt, "yyyy-MM-dd"))
    );
    const avgCommitsPerDay = commitDates.size > 0 ? commits.length / commitDates.size : 0;

    // Cycle time trend
    const cycleTimeTrend = await getCycleTimeMetrics(userId);

    // PR lifecycle times
    let totalTimeToFirstReview = 0;
    let totalTimeToApproval = 0;
    let totalTimeToMerge = 0;
    let firstReviewCount = 0;
    let approvalCount = 0;
    let mergeCount = 0;

    for (const pr of prs) {
      if (pr.reviews.length > 0) {
        totalTimeToFirstReview += differenceInHours(pr.reviews[0].submittedAt, pr.createdAt);
        firstReviewCount++;
      }
      if (pr.mergedAt && pr.reviews.length > 0) {
        totalTimeToApproval += differenceInHours(pr.mergedAt, pr.reviews[0].submittedAt) * 0.7;
        approvalCount++;
        totalTimeToMerge += differenceInHours(pr.mergedAt, pr.reviews[0].submittedAt) * 0.3;
        mergeCount++;
      }
    }

    return NextResponse.json({
      avgPRSize,
      avgReviewTime,
      avgCycleTime,
      mergeRate,
      prSizeDistribution,
      cycleTimeTrend,
      mostProductiveDay,
      peakHours,
      avgCommitsPerDay,
      reviewTimeBreakdown,
      avgTimeToFirstReview: firstReviewCount > 0 ? totalTimeToFirstReview / firstReviewCount : 0,
      avgTimeToApproval: approvalCount > 0 ? totalTimeToApproval / approvalCount : 0,
      avgTimeToMerge: mergeCount > 0 ? totalTimeToMerge / mergeCount : 0,
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}
