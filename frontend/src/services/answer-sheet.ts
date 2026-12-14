import type { PracticeAttempt } from './learning'

export function latestAttemptResults(
  attempts: PracticeAttempt[],
): Record<string, boolean> {
  const latest = new Map<string, PracticeAttempt>()
  for (const attempt of attempts) {
    const previous = latest.get(attempt.pid)
    if (!previous || attempt.answered_at >= previous.answered_at)
      latest.set(attempt.pid, attempt)
  }
  return Object.fromEntries(
    [...latest].map(([pid, attempt]) => [pid, attempt.correct]),
  )
}
