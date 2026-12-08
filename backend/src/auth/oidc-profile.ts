export interface OidcProfileClaims {
  sub?: unknown;
  email?: unknown;
  phone_number?: unknown;
  nickname?: unknown;
  preferred_username?: unknown;
}

// Keep only a display label; raw contact details are not stored locally.
export function accountLabel(profile: OidcProfileClaims): string | null {
  const email = typeof profile.email === 'string' ? profile.email.trim() : '';
  if (/^[^\s@]{1,64}@[^\s@]{1,255}$/.test(email)) {
    const [local, domain] = email.split('@');
    return `${local.slice(0, Math.min(2, Math.max(1, local.length - 1)))}***@${domain}`;
  }
  const phone =
    typeof profile.phone_number === 'string'
      ? profile.phone_number.replace(/[\s()-]/g, '')
      : '';
  if (/^\+?\d{5,20}$/.test(phone)) {
    return phone.length >= 8
      ? `${phone.slice(0, 3)}****${phone.slice(-4)}`
      : `${phone.slice(0, 1)}****${phone.slice(-1)}`;
  }
  return null;
}
