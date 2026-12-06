import dns from 'node:dns';
import ipaddr from 'ipaddr.js';
import { isAllowedHost } from './allowedHosts';

export type UrlValidationResult =
  | { ok: true; url: URL }
  | { ok: false; reason: string };

const MAX_URL_LENGTH = 2048;

function isPublicAddress(address: string): boolean {
  try {
    let parsed = ipaddr.parse(address);

    // Unwrap IPv4-mapped IPv6 addresses (::ffff:127.0.0.1) before checking.
    if (parsed.kind() === 'ipv6') {
      const ipv6 = parsed as ipaddr.IPv6;
      if (ipv6.isIPv4MappedAddress()) {
        parsed = ipv6.toIPv4Address();
      }
    }

    // Only globally routable unicast addresses are allowed. This rejects
    // loopback, private, link-local, CGNAT, multicast, reserved and
    // unspecified ranges for both IPv4 and IPv6.
    return parsed.range() === 'unicast';
  } catch {
    return false;
  }
}

async function resolvesToPublicAddresses(hostname: string): Promise<boolean> {
  try {
    const addresses = await dns.promises.lookup(hostname, {
      all: true,
      verbatim: true,
    });

    if (addresses.length === 0) return false;
    return addresses.every((entry) => isPublicAddress(entry.address));
  } catch {
    return false;
  }
}

function parseHttpsUrl(raw: string): UrlValidationResult {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > MAX_URL_LENGTH) {
    return { ok: false, reason: 'invalid-length' };
  }

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return { ok: false, reason: 'invalid-url' };
  }

  if (url.protocol !== 'https:') {
    return { ok: false, reason: 'insecure-protocol' };
  }

  if (url.username || url.password) {
    return { ok: false, reason: 'credentials-not-allowed' };
  }

  return { ok: true, url };
}

/**
 * Validates a user-supplied download URL before it reaches yt-dlp/youtubei.js:
 * HTTPS only, allowlisted host and only globally routable DNS answers.
 */
export async function validateDownloadUrl(raw: string): Promise<UrlValidationResult> {
  const parsed = parseHttpsUrl(raw);
  if (!parsed.ok) return parsed;

  if (!isAllowedHost(parsed.url.hostname)) {
    return { ok: false, reason: 'host-not-allowed' };
  }

  if (!(await resolvesToPublicAddresses(parsed.url.hostname))) {
    return { ok: false, reason: 'private-or-unresolvable-host' };
  }

  return parsed;
}

/**
 * Validates URLs fetched by the thumbnail proxy. Thumbnails live on many
 * CDNs, so no host allowlist is applied here, but HTTPS and public DNS
 * answers are still required.
 */
export async function validateThumbnailUrl(raw: string): Promise<UrlValidationResult> {
  const parsed = parseHttpsUrl(raw);
  if (!parsed.ok) return parsed;

  if (!(await resolvesToPublicAddresses(parsed.url.hostname))) {
    return { ok: false, reason: 'private-or-unresolvable-host' };
  }

  return parsed;
}
