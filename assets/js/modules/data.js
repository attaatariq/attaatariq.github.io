// Loads the versioned JSON content files. A version bump changes every URL,
// so browsers and the service worker fetch fresh content after a release.
import { VERSION } from './version.js?v=2.0.12';
import { resolve } from './dom.js?v=2.0.12';

const cache = new Map();

export function loadJSON(name) {
  if (!cache.has(name)) {
    const url = `${resolve(`assets/json/${name}.json`)}?v=${encodeURIComponent(VERSION)}`;
    cache.set(name, fetch(url, { credentials: 'same-origin' }).then((res) => {
      if (!res.ok) throw new Error(`Failed to load ${name}.json (${res.status})`);
      return res.json();
    }).catch((err) => {
      cache.delete(name);
      throw err;
    }));
  }
  return cache.get(name);
}

export async function loadAll(names) {
  const entries = await Promise.all(names.map(async (n) => [n, await loadJSON(n)]));
  return Object.fromEntries(entries);
}
