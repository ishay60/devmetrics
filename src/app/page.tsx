import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  GitBranch,
  BarChart3,
  Users,
  TrendingUp,
  Shield,
  Zap,
  Github,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <GitBranch className="h-6 w-6" />
            <span className="text-xl font-bold">DevMetrics</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/auth/signin">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/auth/signin">
              <Button>Get Started</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="container py-24 text-center">
          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
            Developer Analytics
            <br />
            <span className="text-primary">Made Simple</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Get insights into your GitHub activity, track team productivity,
            and monitor codebase health. All in one beautiful dashboard.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link href="/auth/signin">
              <Button size="lg" className="gap-2">
                <Github className="h-5 w-5" />
                Connect with GitHub
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline">
                Learn More
              </Button>
            </Link>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="border-t bg-muted/50 py-24">
          <div className="container">
            <h2 className="text-center text-3xl font-bold">
              Everything you need to understand your code
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
              From personal contribution tracking to team-wide analytics,
              DevMetrics provides the insights you need.
            </p>

            <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardContent className="pt-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <BarChart3 className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">Contribution Heatmap</h3>
                  <p className="mt-2 text-muted-foreground">
                    Visualize your coding activity with a beautiful contribution
                    heatmap, just like on GitHub.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <TrendingUp className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">Cycle Time Analytics</h3>
                  <p className="mt-2 text-muted-foreground">
                    Track PR review times, merge velocity, and identify
                    bottlenecks in your development process.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">Team Insights</h3>
                  <p className="mt-2 text-muted-foreground">
                    Understand team velocity, review load distribution, and
                    identify bus factor risks.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">Repository Health</h3>
                  <p className="mt-2 text-muted-foreground">
                    Get health scores for your repositories based on
                    documentation, activity, and maintenance.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Zap className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">Real-time Sync</h3>
                  <p className="mt-2 text-muted-foreground">
                    Webhooks keep your data up-to-date automatically. No manual
                    refresh needed.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <GitBranch className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">Language Breakdown</h3>
                  <p className="mt-2 text-muted-foreground">
                    See which languages you use most and how your tech stack
                    evolves over time.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24">
          <div className="container text-center">
            <h2 className="text-3xl font-bold">Ready to get started?</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Connect your GitHub account and start tracking your development
              metrics today. It only takes a few seconds.
            </p>
            <Link href="/auth/signin" className="mt-8 inline-block">
              <Button size="lg" className="gap-2">
                <Github className="h-5 w-5" />
                Get Started for Free
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitBranch className="h-5 w-5" />
            <span className="font-semibold">DevMetrics</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Built with Next.js, Prisma, and Tailwind CSS
          </p>
        </div>
      </footer>
    </div>
  );
}
