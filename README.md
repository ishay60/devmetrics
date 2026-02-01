# DevMetrics - Developer Analytics Dashboard

A GitHub analytics dashboard that provides engineering insights, team productivity metrics, and codebase health visualization.

## Features

- **Contribution Heatmap** - Visualize your coding activity over time
- **Personal Metrics** - Track commits, PRs, and code reviews
- **Repository Health** - Monitor documentation, activity, and maintenance status
- **Team Analytics** - View team velocity, review load, and bus factor warnings
- **Cycle Time Tracking** - Measure PR review and merge times

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, shadcn/ui
- **Charts**: Recharts
- **State Management**: TanStack Query, Zustand
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js with GitHub OAuth
- **Deployment**: Vercel (recommended)

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- GitHub OAuth App credentials

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/devmetrics.git
   cd devmetrics
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your configuration:
   ```
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/devmetrics"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key"
   GITHUB_CLIENT_ID="your-github-client-id"
   GITHUB_CLIENT_SECRET="your-github-client-secret"
   ```

4. Start the database (using Docker):
   ```bash
   docker-compose up -d
   ```

5. Run database migrations:
   ```bash
   npx prisma migrate dev
   ```

6. Start the development server:
   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000)

### Setting up GitHub OAuth

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Fill in the details:
   - **Application name**: DevMetrics (or your preferred name)
   - **Homepage URL**: `http://localhost:3000`
   - **Authorization callback URL**: `http://localhost:3000/api/auth/callback/github`
4. Copy the Client ID and Client Secret to your `.env` file

## Project Structure

```
devmetrics/
├── prisma/              # Database schema and migrations
├── src/
│   ├── app/             # Next.js App Router pages
│   │   ├── api/         # API routes
│   │   ├── auth/        # Authentication pages
│   │   └── dashboard/   # Dashboard pages
│   ├── components/      # React components
│   │   ├── ui/          # shadcn/ui components
│   │   ├── charts/      # Chart components
│   │   ├── dashboard/   # Dashboard-specific components
│   │   └── layout/      # Layout components
│   ├── hooks/           # Custom React hooks
│   ├── lib/             # Utility functions and clients
│   └── types/           # TypeScript type definitions
└── docker-compose.yml   # Docker configuration
```

## API Routes

- `POST /api/github/sync` - Sync repositories and data from GitHub
- `POST /api/github/webhook` - Handle GitHub webhooks
- `GET /api/repositories` - List user repositories
- `GET /api/metrics/personal` - Get personal metrics
- `GET /api/metrics/repository/[id]` - Get repository metrics
- `GET /api/metrics/team` - Get team metrics

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTAUTH_URL` | Application URL |
| `NEXTAUTH_SECRET` | Secret for NextAuth.js |
| `GITHUB_CLIENT_ID` | GitHub OAuth App Client ID |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth App Client Secret |
| `GITHUB_WEBHOOK_SECRET` | (Optional) Secret for verifying webhooks |

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables
4. Deploy

### Self-hosted

1. Build the application:
   ```bash
   npm run build
   ```

2. Start the production server:
   ```bash
   npm start
   ```

## License

MIT
