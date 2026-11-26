// src/hooks/useAssetExists.js
//
// Tells us whether a file you were meant to drop into /public has actually
// been added. A missing file on a single-page-app host usually answers 200 with
// the site's index.html, so a plain "did it load" check isn't enough: we also
// compare the content type to what the file should be.
//
//   useAssetExists('/projects/x/technical-summary.pdf', 'application/pdf')
//
// Returns null while checking, then true / false.

import { useEffect, useState } from 'react';

const memo = new Map();

export function useAssetExists(href, expectedType) {
  const [exists, setExists] = useState(() => (memo.has(href) ? memo.get(href) : null));

  useEffect(() => {
    if (!href) return undefined;
    if (memo.has(href)) {
      setExists(memo.get(href));
      return undefined;
    }
    let cancelled = false;
    fetch(href, { method: 'HEAD' })
      .then((res) => {
        const type = (res.headers.get('content-type') || '').toLowerCase();
        return res.ok && type.includes(expectedType);
      })
      .catch(() => false)
      .then((ok) => {
        memo.set(href, ok);
        if (!cancelled) setExists(ok);
      });
    return () => {
      cancelled = true;
    };
  }, [href, expectedType]);

  return exists;
}
