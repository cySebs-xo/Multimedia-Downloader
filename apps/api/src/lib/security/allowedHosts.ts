/**
 * Hosts LinkFetch is able to process, based on the platforms declared in
 * `services/platformService.ts`.
 *
 * Matching is exact or by subdomain (`.example.com`), never by loose suffix.
 */
export const ALLOWED_HOSTS = [
  'youtube.com',
  'youtu.be',
  'tiktok.com',
  'instagram.com',
  'soundcloud.com',
  'vimeo.com',
  'twitch.tv',
  'facebook.com',
  'fb.watch',
  'twitter.com',
  'x.com',
  'reddit.com',
  'pinterest.com',
  'pin.it',
  'linkedin.com',
] as const;

export function isAllowedHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  return ALLOWED_HOSTS.some(
    (allowed) => host === allowed || host.endsWith(`.${allowed}`)
  );
}
