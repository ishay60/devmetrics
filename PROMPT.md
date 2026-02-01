# 📊 devmetrics - Developer Analytics Dashboard

## Project Goal
Build a GitHub/GitLab analytics dashboard that provides engineering insights, team productivity metrics, and codebase health visualization. Demonstrates full-stack development, data visualization, and API integration skills.

## Why This Project?
- Shows full-stack proficiency (Next.js, TypeScript, databases)
- Demonstrates data visualization skills
- Practical utility for engineering teams
- Clean showcase of UI/UX abilities

---

## Core Features to Implement

### Phase 1: GitHub Integration
- [ ] OAuth authentication with GitHub
- [ ] Fetch repositories, commits, PRs, issues
- [ ] Basic activity timeline
- [ ] Contribution heatmap (like GitHub profile)
- [ ] Repository list with stats

### Phase 2: Individual Metrics
- [ ] Commit frequency and patterns
- [ ] Code review turnaround time
- [ ] PR size distribution
- [ ] Language breakdown over time
- [ ] Personal goals and streaks

### Phase 3: Team Metrics
- [ ] Team comparison dashboard
- [ ] PR review load balancing
- [ ] Cycle time (issue → merged PR)
- [ ] Code review coverage
- [ ] Bus factor analysis

### Phase 4: Codebase Health
- [ ] Repository activity trends
- [ ] Stale PR/issue detection
- [ ] Documentation coverage
- [ ] Dependency freshness
- [ ] Technical debt indicators

---

## Technical Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │  Dashboard  │  │   Charts    │  │  Settings   │         │
│  │   Views     │  │ (Recharts)  │  │   Panel     │         │
│  └──────┬──────┘  └──────┬──────┘  └─────────────┘         │
│         └────────────────┴────────────────┐                 │
│                                           │                 │
│  ┌────────────────────────────────────────▼──────────────┐ │
│  │                   TanStack Query                       │ │
│  │              (Data fetching & caching)                 │ │
│  └────────────────────────────────────────┬──────────────┘ │
└───────────────────────────────────────────┼─────────────────┘
                                            │
┌───────────────────────────────────────────▼─────────────────┐
│                     API Routes (Next.js)                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │   GitHub    │  │   Metrics   │  │   Webhook   │         │
│  │   Sync      │  │   Query     │  │   Handler   │         │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘         │
└─────────┼────────────────┼────────────────┼─────────────────┘
          │                │                │
┌─────────▼────────────────▼────────────────▼─────────────────┐
│                    Data Layer                                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ PostgreSQL  │  │    Redis    │  │   GitHub    │         │
│  │  (Storage)  │  │   (Cache)   │  │    API      │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
└─────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

```json
{
  "frontend": {
    "framework": "Next.js 14 (App Router)",
    "language": "TypeScript",
    "styling": "Tailwind CSS + shadcn/ui",
    "charts": "Recharts + D3.js",
    "state": "TanStack Query + Zustand"
  },
  "backend": {
    "runtime": "Next.js API Routes",
    "database": "PostgreSQL + Prisma",
    "cache": "Redis",
    "auth": "NextAuth.js",
    "queue": "Bull (for sync jobs)"
  },
  "deployment": {
    "platform": "Vercel",
    "database": "Supabase or Railway",
    "monitoring": "Vercel Analytics"
  }
}
```

---

## Dashboard Views

### 1. Personal Dashboard
```
┌─────────────────────────────────────────────────────────────┐
│  👤 Ishay Rosengarten          🔥 15 day streak    ⚡ 523  │
├─────────────────────────────────────────────────────────────┤
│  Contribution Heatmap (52 weeks)                            │
│  ░░░█░░░░█████░░██████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │
├──────────────────────┬──────────────────────────────────────┤
│  This Week           │  PR Stats (30d)                      │
│  ├─ 23 commits       │  ├─ 12 PRs opened                    │
│  ├─ 5 PRs merged     │  ├─ 8 PRs merged                     │
│  └─ 15 reviews       │  └─ Avg merge time: 4.2h             │
├──────────────────────┴──────────────────────────────────────┤
│  [Chart: Daily commits over last 30 days]                   │
│  [Chart: Language breakdown pie chart]                      │
└─────────────────────────────────────────────────────────────┘
```

### 2. Repository Dashboard
```
┌─────────────────────────────────────────────────────────────┐
│  📁 ishay60/rustcache                        ⭐ 234  🍴 45  │
├─────────────────────────────────────────────────────────────┤
│  Health Score: 85/100  [████████░░]                         │
│                                                             │
│  ✅ Active development    ⚠️ 3 stale PRs    ❌ No SECURITY.md│
├──────────────────────┬──────────────────────────────────────┤
│  Open Issues: 12     │  Contributors: 8                     │
│  Open PRs: 5         │  Last commit: 2 hours ago            │
├──────────────────────┴──────────────────────────────────────┤
│  [Chart: Commits over time - line chart]                    │
│  [Chart: PR cycle time trend]                               │
│  [Chart: Issue close rate]                                  │
└─────────────────────────────────────────────────────────────┘
```

### 3. Team Dashboard
```
┌─────────────────────────────────────────────────────────────┐
│  👥 Engineering Team                      14 members        │
├─────────────────────────────────────────────────────────────┤
│  Team Velocity (this sprint)                                │
│  [Chart: Stacked bar - commits per person]                  │
├──────────────────────┬──────────────────────────────────────┤
│  PR Review Load      │  Cycle Time                          │
│  Alice: ████████ 12  │  Issue → PR: 2.3d                    │
│  Bob:   ████ 6       │  PR → Review: 4.1h                   │
│  Carol: ██████ 9     │  Review → Merge: 1.2d                │
├──────────────────────┴──────────────────────────────────────┤
│  Bus Factor Warning ⚠️                                       │
│  85% of /src/core commits are from Alice                    │
└─────────────────────────────────────────────────────────────┘
```

---

## Metrics Calculations

### Cycle Time
```typescript
interface CycleTime {
  issueToFirstCommit: number;  // Days from issue creation to first commit
  firstCommitToPR: number;     // Days from first commit to PR opened
  prToFirstReview: number;     // Hours from PR open to first review
  firstReviewToMerge: number;  // Hours from first review to merge
  total: number;               // Total days from issue to merge
}
```

### Code Review Stats
```typescript
interface ReviewStats {
  reviewsGiven: number;
  reviewsReceived: number;
  avgReviewTime: number;       // Hours to complete review
  avgTurnaroundTime: number;   // Hours from request to review
  approvalRate: number;        // % of reviews that are approvals
  commentsPerReview: number;
}
```

### Repository Health Score
```typescript
function calculateHealthScore(repo: Repository): number {
  let score = 100;

  // Activity (-20 if no commits in 30 days)
  if (daysSinceLastCommit > 30) score -= 20;

  // Documentation (-10 if no README, -5 if no CONTRIBUTING)
  if (!hasReadme) score -= 10;
  if (!hasContributing) score -= 5;

  // Issues (-10 if >20 open issues with no activity)
  if (staleIssues > 20) score -= 10;

  // PRs (-15 if PRs older than 30 days)
  if (stalePRs > 0) score -= Math.min(stalePRs * 5, 15);

  // Security (-10 if no SECURITY.md)
  if (!hasSecurityPolicy) score -= 10;

  return Math.max(score, 0);
}
```

---

## Database Schema (Prisma)

```prisma
model User {
  id            String   @id @default(cuid())
  githubId      String   @unique
  username      String
  name          String?
  avatarUrl     String?
  accessToken   String   // Encrypted
  repositories  Repository[]
  metrics       UserMetrics[]
  createdAt     DateTime @default(now())
}

model Repository {
  id            String   @id @default(cuid())
  githubId      Int      @unique
  name          String
  fullName      String
  description   String?
  userId        String
  user          User     @relation(fields: [userId], references: [id])
  commits       Commit[]
  pullRequests  PullRequest[]
  issues        Issue[]
  syncedAt      DateTime?
  createdAt     DateTime @default(now())
}

model Commit {
  id            String   @id @default(cuid())
  sha           String   @unique
  message       String
  authorId      String?
  repositoryId  String
  repository    Repository @relation(fields: [repositoryId], references: [id])
  additions     Int
  deletions     Int
  committedAt   DateTime
}

model PullRequest {
  id            String   @id @default(cuid())
  number        Int
  title         String
  state         PRState
  authorId      String?
  repositoryId  String
  repository    Repository @relation(fields: [repositoryId], references: [id])
  additions     Int
  deletions     Int
  reviews       Review[]
  createdAt     DateTime
  mergedAt      DateTime?
  closedAt      DateTime?
}

model Review {
  id            String   @id @default(cuid())
  pullRequestId String
  pullRequest   PullRequest @relation(fields: [pullRequestId], references: [id])
  reviewerId    String?
  state         ReviewState
  submittedAt   DateTime
}

model UserMetrics {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id])
  date          DateTime @db.Date
  commits       Int      @default(0)
  prsOpened     Int      @default(0)
  prsMerged     Int      @default(0)
  reviewsGiven  Int      @default(0)
  linesAdded    Int      @default(0)
  linesRemoved  Int      @default(0)

  @@unique([userId, date])
}

enum PRState {
  OPEN
  CLOSED
  MERGED
}

enum ReviewState {
  APPROVED
  CHANGES_REQUESTED
  COMMENTED
  DISMISSED
}
```

---

## File Structure

```
devmetrics/
├── package.json
├── README.md
├── LICENSE
├── next.config.js
├── tailwind.config.js
├── docker-compose.yml
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── deploy.yml
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── dashboard/
│   │   │   ├── page.tsx
│   │   │   ├── repositories/
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx
│   │   │   └── team/
│   │   │       └── page.tsx
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   └── [...nextauth]/
│   │   │   ├── github/
│   │   │   │   ├── sync/
│   │   │   │   └── webhook/
│   │   │   └── metrics/
│   │   │       ├── personal/
│   │   │       ├── repository/
│   │   │       └── team/
│   │   └── auth/
│   │       └── signin/
│   ├── components/
│   │   ├── ui/              # shadcn/ui components
│   │   ├── charts/
│   │   │   ├── ContributionHeatmap.tsx
│   │   │   ├── CommitChart.tsx
│   │   │   ├── CycleTimeChart.tsx
│   │   │   ├── LanguageBreakdown.tsx
│   │   │   └── TeamVelocity.tsx
│   │   ├── dashboard/
│   │   │   ├── StatCard.tsx
│   │   │   ├── RepoCard.tsx
│   │   │   └── ActivityFeed.tsx
│   │   └── layout/
│   │       ├── Sidebar.tsx
│   │       └── Header.tsx
│   ├── lib/
│   │   ├── github.ts        # GitHub API client
│   │   ├── metrics.ts       # Metrics calculations
│   │   ├── prisma.ts
│   │   └── utils.ts
│   ├── hooks/
│   │   ├── useMetrics.ts
│   │   └── useRepositories.ts
│   └── types/
│       └── index.ts
└── tests/
    ├── metrics.test.ts
    └── api.test.ts
```

---

## Chart Components

### Contribution Heatmap
```tsx
import { ResponsiveContainer } from 'recharts';

interface HeatmapProps {
  data: Array<{
    date: string;
    count: number;
  }>;
}

export function ContributionHeatmap({ data }: HeatmapProps) {
  // 52 weeks × 7 days grid
  // Color intensity based on contribution count
  // Tooltips showing date and count
}
```

### Cycle Time Trend
```tsx
import { LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';

export function CycleTimeChart({ data }) {
  return (
    <LineChart data={data}>
      <XAxis dataKey="week" />
      <YAxis />
      <Line
        type="monotone"
        dataKey="cycleTime"
        stroke="#8884d8"
        strokeWidth={2}
      />
      <Tooltip />
    </LineChart>
  );
}
```

---

## Success Criteria

This project is complete when:
1. OAuth flow works with GitHub
2. Data syncs automatically via webhooks
3. All three dashboard views are functional
4. Charts render smoothly with real data
5. Mobile-responsive design
6. Deployed and publicly accessible
7. Has comprehensive documentation
