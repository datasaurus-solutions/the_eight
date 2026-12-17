/**
 * Email validation for registration:
 * - format check
 * - reject common typos (gma.com → gmail.com)
 * - allow known public providers (gmail, yahoo, outlook, ...)
 * - other domains need MX records (checked server-side)
 */

const COMMON_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.uk",
  "yahoo.co.in",
  "ymail.com",
  "outlook.com",
  "outlook.co.uk",
  "hotmail.com",
  "hotmail.co.uk",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "aol.com",
  "protonmail.com",
  "proton.me",
  "zoho.com",
  "mail.com",
  "gmx.com",
  "gmx.net",
  "yandex.com",
  "yandex.ru",
  "mail.ru",
  "inbox.com",
  "fastmail.com",
  "tutanota.com",
  "pm.me",
]);

/** Known misspellings → suggested correct domain */
const DOMAIN_TYPOS: Record<string, string> = {
  "gma.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmial.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmail.om": "gmail.com",
  "gmail.comm": "gmail.com",
  "gmailc.om": "gmail.com",
  "gmaill.com": "gmail.com",
  "g mail.com": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "yaoo.com": "yahoo.com",
  "yaho.co": "yahoo.com",
  "hotmial.com": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "hotamil.com": "hotmail.com",
  "outlok.com": "outlook.com",
  "outllok.com": "outlook.com",
  "outloo.com": "outlook.com",
  "icloud.co": "icloud.com",
  "icoud.com": "icloud.com",
};

function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 99;
  const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function findTypoSuggestion(domain: string): string | null {
  if (DOMAIN_TYPOS[domain]) return DOMAIN_TYPOS[domain];

  const parts = domain.split(".");
  if (parts.length < 2) return null;
  const tld = parts[parts.length - 1];
  const sld = parts.slice(0, -1).join(".");

  for (const known of COMMON_EMAIL_DOMAINS) {
    const knownParts = known.split(".");
    const knownTld = knownParts[knownParts.length - 1];
    const knownSld = knownParts.slice(0, -1).join(".");
    if (tld !== knownTld) continue;
    const dist = editDistance(sld, knownSld);
    // gma → gmail (distance 2), gmial → gmail (distance 1)
    if (dist >= 1 && dist <= 2) return known;
  }
  return null;
}

export function getEmailDomain(value: string): string {
  const email = String(value || "").trim().toLowerCase();
  const at = email.lastIndexOf("@");
  if (at < 0) return "";
  return email.slice(at + 1);
}

/** Sync format + typo + known-provider checks (safe for browser). */
export function isValidEmail(value: string): boolean {
  return validateEmailSync(value).ok;
}

export function validateEmailSync(value: string): {
  ok: boolean;
  error?: string;
  domain?: string;
  needsMxCheck?: boolean;
} {
  const email = String(value || "").trim().toLowerCase();
  if (!email || email.length > 254) {
    return { ok: false, error: "Please enter a valid email." };
  }

  const at = email.lastIndexOf("@");
  if (at < 1 || at === email.length - 1) {
    return { ok: false, error: "Email must include @ and a domain." };
  }

  const local = email.slice(0, at);
  const domain = email.slice(at + 1);

  if (
    !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local) ||
    local.startsWith(".") ||
    local.endsWith(".") ||
    local.includes("..")
  ) {
    return {
      ok: false,
      error: "Please enter a valid email with a real domain (e.g. name@gmail.com).",
    };
  }

  if (
    domain.length < 4 ||
    domain.startsWith(".") ||
    domain.endsWith(".") ||
    domain.includes("..") ||
    domain.includes(" ") ||
    !domain.includes(".")
  ) {
    return {
      ok: false,
      error: "Use a valid domain (e.g. name@gmail.com).",
    };
  }

  const labels = domain.split(".");
  if (labels.length < 2) {
    return { ok: false, error: "Use a valid domain (e.g. name@gmail.com)." };
  }

  for (const label of labels) {
    if (
      !label ||
      label.length > 63 ||
      !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(label)
    ) {
      return {
        ok: false,
        error: "Please enter a valid email with a real domain (e.g. name@gmail.com).",
      };
    }
  }

  const tld = labels[labels.length - 1];
  if (!/^[a-z]{2,24}$/i.test(tld)) {
    return {
      ok: false,
      error: "Please enter a valid email with a real domain (e.g. name@gmail.com).",
    };
  }

  // Known good providers first (avoid false typo matches like gmail ↔ ymail)
  if (COMMON_EMAIL_DOMAINS.has(domain)) {
    return { ok: true, domain };
  }

  const typo = findTypoSuggestion(domain);
  if (typo) {
    return {
      ok: false,
      domain,
      error: `Invalid email domain. Did you mean @${typo}?`,
    };
  }

  // Unknown domain (company email, etc.) — format OK; server must verify MX.
  return { ok: true, domain, needsMxCheck: true };
}

export function emailValidationMessage(value: string): string {
  return (
    validateEmailSync(value).error ||
    "Please enter a valid email with a real domain (e.g. name@gmail.com)."
  );
}

/** Server-only: confirm unknown domains have MX (mail) records. */
export async function verifyEmailDomainMx(domain: string): Promise<{
  ok: boolean;
  error?: string;
}> {
  const d = String(domain || "").trim().toLowerCase();
  if (!d) {
    return { ok: false, error: "Use a valid domain (e.g. name@gmail.com)." };
  }

  if (COMMON_EMAIL_DOMAINS.has(d)) {
    return { ok: true };
  }

  const typo = findTypoSuggestion(d);
  if (typo) {
    return { ok: false, error: `Invalid email domain. Did you mean @${typo}?` };
  }

  try {
    const dns = await import("dns/promises");
    try {
      const mx = await dns.resolveMx(d);
      if (mx && mx.length > 0) return { ok: true };
    } catch {
      // fall through to A lookup
    }
    // Some domains accept mail on A record only
    try {
      const a = await dns.resolve4(d);
      if (a && a.length > 0) return { ok: true };
    } catch {
      // ignore
    }
    return {
      ok: false,
      error: "Email domain is not valid. Use a real provider (e.g. gmail.com).",
    };
  } catch {
    return {
      ok: false,
      error: "Could not verify email domain. Please try again.",
    };
  }
}
