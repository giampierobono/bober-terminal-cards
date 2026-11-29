/** Pure helpers for register-resource.mjs, kept separate so they can be unit tested. */

/** URL prefix that identifies the dev-deployed bundle among the Lovelace resources. */
export const RESOURCE_PREFIX = '/local/bober-terminal/';

/** File name of the bundle inside the served directory. */
export const BUNDLE_NAME = 'bober-terminal-cards.js';

/**
 * Builds the resource URL with a cache-busting query.
 * @param {string} version package version
 * @param {number} epoch seconds since the Unix epoch
 * @returns {string}
 */
export function resourceUrl(version, epoch) {
  return `${RESOURCE_PREFIX}${BUNDLE_NAME}?v=${version}-${epoch}`;
}

/**
 * Decides whether to create a new Lovelace resource or update the existing one.
 * @param {Array<{id: string, url: string, type?: string}>} resources current `lovelace/resources`
 * @param {string} url the new resource URL
 * @returns {{ type: 'lovelace/resources/create', res_type: 'module', url: string }
 *   | { type: 'lovelace/resources/update', resource_id: string, res_type: 'module', url: string }}
 */
export function planResource(resources, url) {
  const existing = resources.find((r) => r.url.startsWith(RESOURCE_PREFIX));
  if (existing) {
    return { type: 'lovelace/resources/update', resource_id: existing.id, res_type: 'module', url };
  }
  return { type: 'lovelace/resources/create', res_type: 'module', url };
}
