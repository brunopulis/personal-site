/**
 * Guardrails for outbound HTTP(S) requests made at build time.
 *
 * The URLs we fetch come from environment variables or from content files,
 * and both can end up pointing at hosts we did not intend to reach
 * (a redirect to a loopback or link-local address, for example).
 */

const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /\.local$/i,
  /^127\./,
  /^0\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^\[?::1\]?$/,
  /^\[?fc[0-9a-f]{2}:/i,
  /^\[?fd[0-9a-f]{2}:/i,
  /^\[?fe80:/i
];

export function isPrivateHostname(hostname) {
  const host = String(hostname ?? '')
    .toLowerCase()
    .replace(/^\[|\]$/g, '');
  return PRIVATE_HOST_PATTERNS.some(pattern => pattern.test(host));
}

/**
 * Asserts the URL is safe to fetch: https only and not pointing at a
 * private/loopback address.
 */
export function assertFetchableUrl(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`Invalid download URL: ${url}`);
  }

  if (parsed.protocol !== 'https:') {
    throw new Error(`Download URL must use https: ${url}`);
  }

  if (isPrivateHostname(parsed.hostname)) {
    throw new Error(`Refusing to download from a private host: ${parsed.hostname}`);
  }

  return parsed;
}
