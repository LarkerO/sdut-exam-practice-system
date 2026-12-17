// Keep the policy aligned with frontend/src/services/memory-policy.ts.
export const memoryIntervals = [
  300, 1800, 43200, 86400, 172800, 345600, 604800, 1296000, 2592000, 7776000,
  15552000, 31104000, 62208000, 124416000, 248832000,
];

export interface MemoryAttempt {
  event_id: string;
  pid: string;
  course: number;
  subject: number;
  type: number;
  answer: string[];
  correct: boolean;
  answered_at: number;
  kind: 'attempt' | 'correction' | 'dismiss';
  correction_of?: string;
}
export interface MemoryState {
  last_event_id?: string;
  pid: string;
  course: number;
  subject: number;
  type: number;
  stage: number;
  interval: number;
  due_at: number;
  errors: number;
  wrong: boolean;
  answered_at: number;
}
export function memoryStates(events: MemoryAttempt[]): MemoryState[] {
  // A removal applies to one failed attempt. A subsequent mistake is visible again.
  const dismissed = new Set(
    events
      .filter((event) => event.kind === 'dismiss')
      .map((event) => event.correction_of),
  );
  const states = new Map<string, MemoryState>();
  for (const event of [...events].sort(
    (a, b) =>
      a.answered_at - b.answered_at || a.event_id.localeCompare(b.event_id),
  )) {
    if (event.kind !== 'attempt') continue;
    const previous = states.get(event.pid);
    const stage = event.correct
      ? Math.min((previous?.stage ?? 0) + 1, memoryIntervals.length - 1)
      : -1;
    const interval = event.correct ? memoryIntervals[stage] : 5;
    states.set(event.pid, {
      last_event_id: event.event_id,
      pid: event.pid,
      course: event.course,
      subject: event.subject,
      type: event.type,
      stage,
      interval,
      due_at: event.answered_at + interval * 1000,
      errors: (previous?.errors || 0) + (event.correct ? 0 : 1),
      wrong: !event.correct && !dismissed.has(event.event_id),
      answered_at: event.answered_at,
    });
  }
  return [...states.values()];
}
