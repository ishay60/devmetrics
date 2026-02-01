import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getRelativeTime } from "@/lib/utils";
import {
  GitCommit,
  GitPullRequest,
  MessageSquare,
  GitMerge,
  CircleDot,
} from "lucide-react";

type ActivityType = "commit" | "pr_opened" | "pr_merged" | "review" | "issue";

interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  description?: string;
  author: {
    name: string;
    avatarUrl?: string;
  };
  repository: string;
  createdAt: Date;
}

interface ActivityFeedProps {
  activities: Activity[];
  title?: string;
}

const activityIcons: Record<ActivityType, typeof GitCommit> = {
  commit: GitCommit,
  pr_opened: GitPullRequest,
  pr_merged: GitMerge,
  review: MessageSquare,
  issue: CircleDot,
};

const activityColors: Record<ActivityType, string> = {
  commit: "text-blue-500",
  pr_opened: "text-green-500",
  pr_merged: "text-purple-500",
  review: "text-orange-500",
  issue: "text-yellow-500",
};

export function ActivityFeed({
  activities,
  title = "Recent Activity",
}: ActivityFeedProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[400px]">
          <div className="space-y-4 p-6 pt-0">
            {activities.map((activity) => {
              const Icon = activityIcons[activity.type];
              const iconColor = activityColors[activity.type];

              return (
                <div
                  key={activity.id}
                  className="flex items-start gap-4 rounded-lg border p-3"
                >
                  <div className={`mt-0.5 ${iconColor}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-5 w-5">
                        <AvatarImage src={activity.author.avatarUrl} />
                        <AvatarFallback className="text-xs">
                          {activity.author.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">
                        {activity.author.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {getRelativeTime(new Date(activity.createdAt))}
                      </span>
                    </div>
                    <p className="text-sm">{activity.title}</p>
                    {activity.description && (
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {activity.description}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {activity.repository}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
