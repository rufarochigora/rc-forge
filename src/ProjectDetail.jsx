// src/ProjectDetail.jsx
//
// /projects/:slug : the full write-up behind a project card ("View Project").

import React from 'react';
import { useParams } from 'react-router-dom';
import SharedFooter from './SharedFooter';
import NotFound from './NotFound';
import PageHero from './components/power/PageHero';
import SectionHeader from './components/power/SectionHeader';
import CtaBand from './components/power/CtaBand';
import ActionLink from './components/power/ActionLink';
import ProjectImage from './components/engineering/ProjectImage';
import { GithubMetaLine } from './components/engineering/ProjectCard';
import { usePageMeta } from './hooks/usePageMeta';
import { useAssetExists } from './hooks/useAssetExists';
import { getProjectBySlug } from './data/projects';
import { PROJECTS_PATH, SERVICES, SERVICES_HUB_PATH } from './config/engineering';
import './styles/power-infrastructure.css';
import './styles/engineering.css';

/** A document link that only appears once the file has really been uploaded. */
function DocumentLink({ doc }) {
  const exists = useAssetExists(doc.href, 'pdf');
  if (!exists) return null;
  return (
    <ActionLink href={doc.href} variant="outline">
      {doc.label}
    </ActionLink>
  );
}

/** A gallery photo that disappears entirely if the file isn't there. */
function GalleryPhoto({ src, alt }) {
  const [failed, setFailed] = React.useState(false);
  if (failed) return null;
  return (
    <figure className="rce-gallery-item">
      <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} />
    </figure>
  );
}

function BulletSection({ id, title, items }) {
  if (!items || items.length === 0) return null;
  return (
    <section className="rce-block" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <ul className="rce-bullets">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

function ProjectDetailBody({ project }) {
  usePageMeta({
    title: `${project.title} | Engineering Projects | RC Forge Zimbabwe`,
    description: project.solution,
    path: `${PROJECTS_PATH}/${project.slug}`,
    noindex: !project.published,
  });

  const { title, category, status, cover, gallery = [], problem, solution, technologies, features, applications } = project;

  return (
    <div className="rcp-page">
      <PageHero
        crumbs={[{ label: 'Engineering Projects', to: PROJECTS_PATH }, { label: title }]}
        title={title}
        subtitle={`${category}${status ? ` · ${status}` : ''}`}
        actions={
          <>
            <ActionLink to={`${SERVICES_HUB_PATH}?ref=${encodeURIComponent(project.slug)}`} variant="primary">
              Request a Similar Project
            </ActionLink>
            {project.videoUrl && (
              <ActionLink href={project.videoUrl} variant="secondary">
                Watch Demonstration
              </ActionLink>
            )}
            {project.github && (
              <ActionLink href={project.github.url} variant="secondary">
                View GitHub Repository
              </ActionLink>
            )}
          </>
        }
      />

      <main className="rcp-main rce-detail">
        <div className="rce-detail-cover">
          <ProjectImage src={cover} alt={`${title} project photo`} category={category} variant="hero" />
        </div>

        <div className="rce-detail-grid">
          <section className="rce-block" aria-labelledby="d-problem">
            <h2 id="d-problem">The problem</h2>
            <p>{problem}</p>
          </section>
          <section className="rce-block" aria-labelledby="d-solution">
            <h2 id="d-solution">The solution</h2>
            <p>{solution}</p>
          </section>
        </div>

        <div className="rce-detail-grid">
          <BulletSection id="d-features" title="Main features" items={features} />
          <BulletSection id="d-apps" title="Applications" items={applications} />
        </div>

        {technologies.length > 0 && (
          <section className="rce-block" aria-labelledby="d-tech">
            <h2 id="d-tech">Technologies, components and methods</h2>
            <ul className="rcp-tags rce-tags">
              {technologies.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          </section>
        )}

        {gallery.length > 0 && (
          <section className="rcp-section" aria-labelledby="d-gallery">
            <SectionHeader id="d-gallery" title="Gallery" />
            <div className="rce-gallery">
              {gallery.map((src, index) => (
                <GalleryPhoto key={src} src={src} alt={`${title}, photo ${index + 1}`} />
              ))}
            </div>
          </section>
        )}

        {(project.github || (project.documents && project.documents.length > 0)) && (
          <section className="rce-block" aria-labelledby="d-links">
            <h2 id="d-links">Source code and documentation</h2>
            <div className="rce-card-actions">
              {project.github && (
                <ActionLink href={project.github.url} variant="outline">
                  View GitHub Repository
                </ActionLink>
              )}
              {(project.documents || []).map((doc) => (
                <DocumentLink key={doc.href} doc={doc} />
              ))}
            </div>
            {project.github && <GithubMetaLine repo={project.github.repo} />}
          </section>
        )}

        <section className="rcp-section">
          <CtaBand
            title="Want something like this?"
            text="Tell us what you need. We will confirm the scope and price with you before any work starts."
          >
            <ActionLink to={`${SERVICES_HUB_PATH}?ref=${encodeURIComponent(project.slug)}`} variant="primary">
              Request a Similar Project
            </ActionLink>
            <ActionLink to={SERVICES.printing.path} variant="secondary">
              Submit Your Own Design
            </ActionLink>
          </CtaBand>
        </section>

        <nav className="rcp-footer-links" aria-label="Related pages">
          <ActionLink to={PROJECTS_PATH} variant="link-dark">
            All engineering projects
          </ActionLink>
        </nav>
      </main>

      <SharedFooter />
    </div>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const project = getProjectBySlug(slug);
  if (!project) return <NotFound />;
  return <ProjectDetailBody project={project} />;
}
