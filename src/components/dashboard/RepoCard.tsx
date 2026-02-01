import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Star, GitFork, Circle, AlertCircle } from "lucide-react";
import { formatNumber, getRelativeTime } from "@/lib/utils";

interface RepoCardProps {
  id: string;
  name: string;
  fullName: string;
  description: string | null;
  language: string | null;
  stargazersCount: number;
  forksCount: number;
  openIssuesCount: number;
  healthScore?: number;
  lastCommitAt?: Date;
}

const languageColors: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f7df1e",
  Python: "#3572A5",
  Rust: "#dea584",
  Go: "#00ADD8",
  Java: "#b07219",
  Ruby: "#701516",
  PHP: "#4F5D95",
  C: "#555555",
  "C++": "#f34b7d",
  "C#": "#178600",
  Swift: "#ffac45",
  Kotlin: "#A97BFF",
};

export function RepoCard({
  id,
  name,
  fullName,
  description,
  language,
  stargazersCount,
  forksCount,
  openIssuesCount,
  healthScore = 85,
  lastCommitAt,
}: RepoCardProps) {
  const languageColor = language ? languageColors[language] || "#6e7681" : undefined;

  return (
    <Link href={`/dashboard/repositories/${id}`}>
      <Card className="transition-shadow hover:shadow-md">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-primary hover:underline">
                {name}
              </h3>
              <p className="text-sm text-muted-foreground">{fullName}</p>
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Star className="h-4 w-4" />
              {formatNumber(stargazersCount)}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {description && (
            <p className="mb-4 text-sm text-muted-foreground line-clamp-2">
              {description}
            </p>
          )}
          <div className="mb-4 flex items-center gap-4 text-sm text-muted-foreground">
            {language && (
              <div className="flex items-center gap-1">
                <Circle
                  className="h-3 w-3"
                  style={{ fill: languageColor, color: languageColor }}
                />
                {language}
              </div>
            )}
            <div className="flex items-center gap-1">
              <GitFork className="h-3 w-3" />
              {formatNumber(forksCount)}
            </div>
            {openIssuesCount > 0 && (
              <div className="flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {openIssuesCount} issues
              </div>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Health Score</span>
              <span className="font-medium">{healthScore}/100</span>
            </div>
            <Progress value={healthScore} className="h-2" />
          </div>
          {lastCommitAt && (
            <p className="mt-3 text-xs text-muted-foreground">
              Last commit {getRelativeTime(new Date(lastCommitAt))}
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
