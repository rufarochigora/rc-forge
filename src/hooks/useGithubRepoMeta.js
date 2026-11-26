// src/hooks/useGithubRepoMeta.js
//
// OPTIONAL enrichment: "last updated" and star count for a project's public
// repository. The portfolio never depends on it:
//   * everything important comes from data/projects.js and local pictures;
//   * the request has a short timeout and any failure (offline, rate limit,
//     GitHub down) is swallowed, so the line just doesn't appear;
//   * successful answers are cached in localStorage for 12 hours, which also
//     keeps a visitor well under GitHub's unauthenticated rate limit.

import { useEffect, useState } from 'react';

const TTL_MS = 12 * 60 * 60 * 1000;
const TIMEOUT_MS = 4000;

function readCache(repo) {
  try {
    const raw = localStorage.getItem(`rc-gh-${repo}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Date.now() - parsed.at < TTL_MS ? parsed.data : null;
  } catch {
    return null;
  }
}

function writeCache(repo, data) {
  try {
    localStorage.setItem(`rc-gh-${repo}`, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* storage unavailable: just skip caching */
  }
}

/** @param {string | undefined} repo  "owner/name" */
export function useGithubRepoMeta(repo) {
  const [meta, setMeta] = useState(() => (repo ? readCache(repo) : null));

  useEffect(() => {
    if (!repo) return undefined;
    const cached = readCache(repo);
    if (cached) {
      setMeta(cached);
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    fetch(`https://api.github.com/repos/${repo}`, {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!json || json.private) return; // never surface anything that isn't public
        const data = {
          pushedAt: json.pushed_at || null,
          stars: typeof json.stargazers_count === 'number' ? json.stargazers_count : null,
          language: json.language || null,
        };
        writeCache(repo, data);
        setMeta(data);
      })
      .catch(() => {
        /* GitHub unreachable or rate-limited: the saved project info is enough */
      })
      .finally(() => clearTimeout(timer));

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [repo]);

  return meta;
}

export function formatPushedAt(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}
