import type { Language } from '@sdut/oj-contracts';

export const OJ_LANGUAGES: readonly Language[] = ['mysql', 'python'] as const;

export const OJ_LANGUAGE_QUESTION_TYPE: Record<Language, number> = {
  python: 10,
  mysql: 11,
};

export const OJ_QUESTION_TYPES = [10, 11] as const;

export function ojEnabled(): boolean {
  return (
    process.env.OJ_ENABLED === 'true' &&
    (process.env.OJ_WORKER_TOKEN?.length || 0) >= 32
  );
}

/**
 * Returns the set of enabled OJ languages.
 * When OJ is enabled and OJ_ENABLED_LANGUAGES is omitted, defaults to mysql
 * only so Python questions stay hidden until the P4 sandbox worker is ready.
 */
export function enabledOjLanguages(): Set<Language> {
  if (!ojEnabled()) return new Set();
  const raw = process.env.OJ_ENABLED_LANGUAGES;
  if (raw === undefined || raw.trim() === '') return new Set(['mysql']);
  const allowed = new Set<Language>();
  for (const part of raw.split(',')) {
    const lang = part.trim().toLowerCase();
    if (lang === 'mysql' || lang === 'python') allowed.add(lang);
  }
  return allowed;
}

export function isOjLanguageEnabled(language: Language): boolean {
  return enabledOjLanguages().has(language);
}

export function disabledOjQuestionTypes(): number[] {
  const active = enabledOjLanguages();
  return OJ_LANGUAGES.filter((lang) => !active.has(lang)).map(
    (lang) => OJ_LANGUAGE_QUESTION_TYPE[lang],
  );
}
