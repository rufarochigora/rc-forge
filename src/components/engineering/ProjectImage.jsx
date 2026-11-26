// src/components/engineering/ProjectImage.jsx
//
// A project picture that never looks broken: if the file hasn't been added to
// /public/projects yet (or fails to load), a neutral blueprint-style
// placeholder labelled with the category is shown instead.

import React, { useState } from 'react';

export default function ProjectImage({ src, alt, category, variant = 'card' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`rce-placeholder rce-placeholder--${variant}`} role="img" aria-label={`${alt} (photo coming soon)`}>
        <span>{category}</span>
        <small>Photo coming soon</small>
      </div>
    );
  }

  return (
    <img
      className={`rce-image rce-image--${variant}`}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
