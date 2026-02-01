import { describe, it, expect } from 'vitest'
import { calculateHealthScore } from './metrics'

describe('calculateHealthScore', () => {
  it('returns 100 for a perfect repository', () => {
    const score = calculateHealthScore({
      hasReadme: true,
      hasContributing: true,
      hasSecurityPolicy: true,
      daysSinceLastCommit: 0,
      staleIssues: 0,
      stalePRs: 0,
    })
    expect(score).toBe(100)
  })

  it('deducts 20 points for inactive repos (>30 days)', () => {
    const score = calculateHealthScore({
      hasReadme: true,
      hasContributing: true,
      hasSecurityPolicy: true,
      daysSinceLastCommit: 31,
      staleIssues: 0,
      stalePRs: 0,
    })
    expect(score).toBe(80)
  })

  it('deducts 10 points for missing README', () => {
    const score = calculateHealthScore({
      hasReadme: false,
      hasContributing: true,
      hasSecurityPolicy: true,
      daysSinceLastCommit: 0,
      staleIssues: 0,
      stalePRs: 0,
    })
    expect(score).toBe(90)
  })

  it('deducts 5 points for missing CONTRIBUTING', () => {
    const score = calculateHealthScore({
      hasReadme: true,
      hasContributing: false,
      hasSecurityPolicy: true,
      daysSinceLastCommit: 0,
      staleIssues: 0,
      stalePRs: 0,
    })
    expect(score).toBe(95)
  })

  it('deducts 10 points for missing SECURITY policy', () => {
    const score = calculateHealthScore({
      hasReadme: true,
      hasContributing: true,
      hasSecurityPolicy: false,
      daysSinceLastCommit: 0,
      staleIssues: 0,
      stalePRs: 0,
    })
    expect(score).toBe(90)
  })

  it('deducts 10 points for >20 stale issues', () => {
    const score = calculateHealthScore({
      hasReadme: true,
      hasContributing: true,
      hasSecurityPolicy: true,
      daysSinceLastCommit: 0,
      staleIssues: 21,
      stalePRs: 0,
    })
    expect(score).toBe(90)
  })

  it('deducts 5 points per stale PR (max 15)', () => {
    const oneStale = calculateHealthScore({
      hasReadme: true,
      hasContributing: true,
      hasSecurityPolicy: true,
      daysSinceLastCommit: 0,
      staleIssues: 0,
      stalePRs: 1,
    })
    expect(oneStale).toBe(95)

    const maxStale = calculateHealthScore({
      hasReadme: true,
      hasContributing: true,
      hasSecurityPolicy: true,
      daysSinceLastCommit: 0,
      staleIssues: 0,
      stalePRs: 10,
    })
    expect(maxStale).toBe(85) // capped at 15 points
  })

  it('clamps at minimum 30 with max deductions (70 total)', () => {
    // Max deductions: activity(-20) + readme(-10) + contributing(-5) +
    // security(-10) + staleIssues(-10) + stalePRs(-15 capped) = 70
    const score = calculateHealthScore({
      hasReadme: false,
      hasContributing: false,
      hasSecurityPolicy: false,
      daysSinceLastCommit: 999,
      staleIssues: 100,
      stalePRs: 50,
    })
    expect(score).toBe(30)
  })

  it('accumulates multiple deductions correctly', () => {
    const score = calculateHealthScore({
      hasReadme: false,       // -10
      hasContributing: false, // -5
      hasSecurityPolicy: false, // -10
      daysSinceLastCommit: 45, // -20
      staleIssues: 25,        // -10
      stalePRs: 2,            // -10
    })
    expect(score).toBe(35)
  })
})
