# DevMetrics

[![CI](https://github.com/ishay60/devmetrics/actions/workflows/ci.yml/badge.svg)](https://github.com/ishay60/devmetrics/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-15-black.svg)](https://nextjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Demo](https://img.shields.io/badge/Demo-Live-green.svg)](https://devmetrics-three.vercel.app)

A GitHub analytics dashboard for developers who want data-driven insights into their coding patterns.

**[Live Demo](https://devmetrics-three.vercel.app)**

![Dashboard Preview](./docs/dashboard-preview.png)

## Features

- **Contribution Heatmap** - GitHub-style activity visualization
- **Commit Analytics** - Track velocity and patterns over time
- **PR Metrics** - Merge times, review cycles, throughput
- **Team Insights** - Contributor breakdown and review distribution
- **Repository Health** - Documentation coverage, staleness detection

## Quick Start

```bash
# Clone and install
git clone https://github.com/ishay60/devmetrics.git && cd devmetrics
npm install

# Start database
docker-compose up -d

# Configure environment
cp .env.example .env  # Then add your GitHub OAuth credentials

# Run migrations and start
npx prisma migrate dev
npm run dev
```

Open [localhost:3000](http://localhost:3000) and sign in with GitHub.

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Next.js 15, React 18, TypeScript |
| Styling | Tailwind CSS, shadcn/ui |
| Data | PostgreSQL, Prisma ORM |
| Charts | Recharts |
| Auth | NextAuth.js (GitHub OAuth) |
| State | TanStack Query, Zustand |

## Architecture

```
src/
├── app/                 # Next.js App Router
│   ├── api/            # REST endpoints
│   └── dashboard/      # Dashboard pages
├── components/
│   ├── charts/         # Recharts visualizations
│   └── ui/             # shadcn/ui primitives
├── lib/                # Business logic
│   ├── github.ts       # GitHub API client
│   └── metrics.ts      # Analytics calculations
└── hooks/              # React Query hooks
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | Session encryption key |
| `GITHUB_CLIENT_ID` | OAuth App client ID |
| `GITHUB_CLIENT_SECRET` | OAuth App secret |

## Development

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run lint         # ESLint
npm run test         # Run tests
npm run test:cov     # Coverage report
```

## License

MIT
