"use client";

import { useMemo } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn, getContributionLevel } from "@/lib/utils";
import { format, eachDayOfInterval, subWeeks, startOfWeek } from "date-fns";

interface ContributionDay {
  date: string;
  count: number;
}

interface ContributionHeatmapProps {
  data: ContributionDay[];
  weeks?: number;
}

export function ContributionHeatmap({
  data,
  weeks = 52,
}: ContributionHeatmapProps) {
  const contributionMap = useMemo(() => {
    const map = new Map<string, number>();
    data.forEach((d) => map.set(d.date, d.count));
    return map;
  }, [data]);

  const calendar = useMemo(() => {
    const today = new Date();
    const startDate = startOfWeek(subWeeks(today, weeks - 1));
    const days = eachDayOfInterval({ start: startDate, end: today });

    const weekGroups: Date[][] = [];
    let currentWeek: Date[] = [];

    days.forEach((day, index) => {
      currentWeek.push(day);
      if (day.getDay() === 6 || index === days.length - 1) {
        weekGroups.push(currentWeek);
        currentWeek = [];
      }
    });

    return weekGroups;
  }, [weeks]);

  const months = useMemo(() => {
    const monthLabels: { label: string; index: number }[] = [];
    let lastMonth = -1;

    calendar.forEach((week, weekIndex) => {
      const firstDayOfWeek = week[0];
      const month = firstDayOfWeek.getMonth();
      if (month !== lastMonth) {
        monthLabels.push({
          label: format(firstDayOfWeek, "MMM"),
          index: weekIndex,
        });
        lastMonth = month;
      }
    });

    return monthLabels;
  }, [calendar]);

  const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="w-full overflow-x-auto">
      <div className="inline-block min-w-full">
        <div className="mb-2 flex pl-8">
          {months.map((month, i) => (
            <div
              key={i}
              className="text-xs text-muted-foreground"
              style={{
                marginLeft: i === 0 ? 0 : `${(month.index - (months[i - 1]?.index || 0) - 1) * 14}px`,
              }}
            >
              {month.label}
            </div>
          ))}
        </div>
        <div className="flex gap-1">
          <div className="flex flex-col gap-1 pr-2">
            {dayLabels.map((day, i) => (
              <div
                key={day}
                className={cn(
                  "h-3 text-xs text-muted-foreground",
                  i % 2 === 1 && "invisible"
                )}
              >
                {day}
              </div>
            ))}
          </div>
          <TooltipProvider>
            <div className="flex gap-[3px]">
              {calendar.map((week, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-[3px]">
                  {Array.from({ length: 7 }).map((_, dayIndex) => {
                    const day = week.find((d) => d.getDay() === dayIndex);
                    if (!day) {
                      return (
                        <div key={dayIndex} className="h-3 w-3" />
                      );
                    }
                    const dateStr = format(day, "yyyy-MM-dd");
                    const count = contributionMap.get(dateStr) || 0;
                    const level = getContributionLevel(count);

                    return (
                      <Tooltip key={dayIndex}>
                        <TooltipTrigger asChild>
                          <div
                            className={cn(
                              "contribution-cell h-3 w-3 cursor-pointer",
                              `contribution-level-${level}`
                            )}
                          />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="text-xs">
                            <strong>{count} contributions</strong> on{" "}
                            {format(day, "MMM d, yyyy")}
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>
              ))}
            </div>
          </TooltipProvider>
        </div>
        <div className="mt-2 flex items-center justify-end gap-2 text-xs text-muted-foreground">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <div
              key={level}
              className={cn("contribution-cell h-3 w-3", `contribution-level-${level}`)}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
