import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  cn,
  formatNumber,
  formatDuration,
  getRelativeTime,
  getContributionLevel,
} from './utils'

describe('cn', () => {
  it('merges class names correctly', () => {
    expect(cn('px-2', 'py-1')).toBe('px-2 py-1')
  })

  it('handles conditional classes', () => {
    expect(cn('base', false && 'hidden', true && 'visible')).toBe('base visible')
  })

  it('merges tailwind conflicts correctly', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4')
    expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500')
  })
})

describe('formatNumber', () => {
  it('formats numbers under 1000 as-is', () => {
    expect(formatNumber(0)).toBe('0')
    expect(formatNumber(42)).toBe('42')
    expect(formatNumber(999)).toBe('999')
  })

  it('formats thousands with K suffix', () => {
    expect(formatNumber(1000)).toBe('1.0K')
    expect(formatNumber(1500)).toBe('1.5K')
    expect(formatNumber(42000)).toBe('42.0K')
    expect(formatNumber(999999)).toBe('1000.0K')
  })

  it('formats millions with M suffix', () => {
    expect(formatNumber(1000000)).toBe('1.0M')
    expect(formatNumber(2500000)).toBe('2.5M')
    expect(formatNumber(10000000)).toBe('10.0M')
  })
})

describe('formatDuration', () => {
  it('formats minutes for less than 1 hour', () => {
    expect(formatDuration(0.5)).toBe('30m')
    expect(formatDuration(0.25)).toBe('15m')
    expect(formatDuration(0.1)).toBe('6m')
  })

  it('formats hours for less than 24 hours', () => {
    expect(formatDuration(1)).toBe('1.0h')
    expect(formatDuration(2.5)).toBe('2.5h')
    expect(formatDuration(23.9)).toBe('23.9h')
  })

  it('formats days for 24+ hours', () => {
    expect(formatDuration(24)).toBe('1.0d')
    expect(formatDuration(48)).toBe('2.0d')
    expect(formatDuration(36)).toBe('1.5d')
  })
})

describe('getRelativeTime', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-15T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns "just now" for recent times', () => {
    const date = new Date('2024-01-15T11:59:30Z')
    expect(getRelativeTime(date)).toBe('just now')
  })

  it('returns minutes ago', () => {
    const date = new Date('2024-01-15T11:55:00Z')
    expect(getRelativeTime(date)).toBe('5 minutes ago')
  })

  it('returns singular minute', () => {
    const date = new Date('2024-01-15T11:59:00Z')
    expect(getRelativeTime(date)).toBe('1 minute ago')
  })

  it('returns hours ago', () => {
    const date = new Date('2024-01-15T09:00:00Z')
    expect(getRelativeTime(date)).toBe('3 hours ago')
  })

  it('returns singular hour', () => {
    const date = new Date('2024-01-15T11:00:00Z')
    expect(getRelativeTime(date)).toBe('1 hour ago')
  })

  it('returns days ago', () => {
    const date = new Date('2024-01-13T12:00:00Z')
    expect(getRelativeTime(date)).toBe('2 days ago')
  })

  it('returns weeks ago', () => {
    const date = new Date('2024-01-01T12:00:00Z')
    expect(getRelativeTime(date)).toBe('2 weeks ago')
  })

  it('returns months ago', () => {
    const date = new Date('2023-11-15T12:00:00Z')
    expect(getRelativeTime(date)).toBe('2 months ago')
  })
})

describe('getContributionLevel', () => {
  it('returns 0 for no contributions', () => {
    expect(getContributionLevel(0)).toBe(0)
  })

  it('returns 1 for 1-2 contributions', () => {
    expect(getContributionLevel(1)).toBe(1)
    expect(getContributionLevel(2)).toBe(1)
  })

  it('returns 2 for 3-5 contributions', () => {
    expect(getContributionLevel(3)).toBe(2)
    expect(getContributionLevel(5)).toBe(2)
  })

  it('returns 3 for 6-10 contributions', () => {
    expect(getContributionLevel(6)).toBe(3)
    expect(getContributionLevel(10)).toBe(3)
  })

  it('returns 4 for 11+ contributions', () => {
    expect(getContributionLevel(11)).toBe(4)
    expect(getContributionLevel(100)).toBe(4)
  })
})
