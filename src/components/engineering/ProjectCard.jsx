// src/components/engineering/ProjectCard.jsx
//
// One portfolio card. Every optional piece (video, repository, status, photo)
// is simply left out when the project doesn't have it.

import React from 'react';
import ActionLink from '../power/ActionLink';
import ProjectImage from './ProjectImage';
import { useGithubRepoMeta, formatPushedAt } from '../../hooks/useGithubRepoMeta';
import { SERVICES_HUB_PATH } from '../../config/engineering';

export function GithubMetaLine({ repo }) {
  const meta = useGithubRepoMeta(repo);
  if (!meta) return null;
  const parts = [];
  if (meta.pushedAt) parts.push(`Updated ${formatPushedAt(meta.pushedAt)}`);
  if (meta.stars) parts.push(`★ ${meta.stars}`);
  if (parts.length === 0) return null;
  return <p className="rce-ghmeta">{parts.join(' · ')}</p>;
}

export default function ProjectCard({ project }) {
  const { slug, title, category, status, cover, problem, solution, technologies, videoUrl, github, published } = project;

  return (
    <article className="rce-card">
      <div className="rce-card-media">
        <ProjectImage src={cover} alt={`${title} project photo`} category={category} />
        {status && (
          <span className="rce-badge rce-badge--status" data-status={status}>
            {status}
          </span>
        )}
        {!published && <span className="rce-badge rce-badge--draft">Draft: not public</span>}
      </div>

      <div className="rce-card-body">
        <p className="rce-category">{category}</p>
        <h3>{title}</h3>

        <p className="rce-label">The problem</p>
        <p className="rce-text">{problem}</p>
        <p className="rce-label">The solution</p>
        <p className="rce-text">{solution}</p>

        {technologies.length > 0 && (
          <ul className="rcp-tags rce-tags" aria-label="Technologies and methods">
            {technologies.slice(0, 6).map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        )}

        {github && <GithubMetaLine repo={github.repo} />}

        <div className="rce-card-actions">
          <ActionLink to={`/projects/${slug}`} variant="brand" aria-label={`View project: ${title}`}>
            View Project
          </ActionLink>
          {videoUrl && (
            <ActionLink href={videoUrl} variant="outline" aria-label={`Watch demonstration: ${title}`}>
              Watch Demonstration
            </ActionLink>
          )}
          {github && (
            <ActionLink href={github.url} variant="outline" aria-label={`View GitHub repository: ${title}`}>
              View GitHub Repository
            </ActionLink>
          )}
          <ActionLink
            to={`${SERVICES_HUB_PATH}?ref=${encodeURIComponent(slug)}`}
            variant="link-dark"
            aria-label={`Request a project similar to ${title}`}
          >
            Request a Similar Project
          </ActionLink>
        </div>
      </div>
    </article>
  );
}
