// src/EngineeringProjects.jsx
//
// /projects : "Our Engineering Projects". All content comes from
// data/projects.js (nothing is fetched from GitHub to render the page), so it
// loads the same whether or not GitHub is reachable.

import React, { useMemo, useState } from 'react';
import SharedFooter from './SharedFooter';
import PageHero from './components/power/PageHero';
import SectionHeader from './components/power/SectionHeader';
import CtaBand from './components/power/CtaBand';
import ActionLink from './components/power/ActionLink';
import ProjectCard from './components/engineering/ProjectCard';
import { usePageMeta } from './hooks/usePageMeta';
import { getVisibleProjects, PROJECT_CATEGORIES } from './data/projects';
import { PROJECTS_PATH, SERVICES, SERVICES_HUB_PATH } from './config/engineering';
import './styles/power-infrastructure.css';
import './styles/engineering.css';

export default function EngineeringProjects() {
  usePageMeta({
    title: 'Our Engineering Projects | RC Forge Zimbabwe',
    description:
      'Engineering prototypes, embedded systems, electronics and software projects completed by RC Forge. See the work, then request a similar project or submit your own design.',
    path: PROJECTS_PATH,
  });

  const projects = getVisibleProjects();
  const [category, setCategory] = useState('All');

  const categories = useMemo(() => {
    const used = new Set(projects.map((project) => project.category));
    return ['All', ...PROJECT_CATEGORIES.filter((name) => used.has(name))];
  }, [projects]);

  const shown = category === 'All' ? projects : projects.filter((project) => project.category === category);

  return (
    <div className="rcp-page">
      <PageHero
        crumbs={[{ label: 'Engineering Projects' }]}
        title="Our Engineering Projects"
        subtitle="Prototypes, embedded systems, electronics and software we have built. Look at the work, judge the quality, then ask us to build something for you."
        actions={
          <>
            <ActionLink to={SERVICES_HUB_PATH} variant="primary">
              Engineering Prototyping &amp; 3D Printing Services
            </ActionLink>
            <ActionLink to={SERVICES.printing.path} variant="secondary">
              Submit Your Own Design
            </ActionLink>
          </>
        }
      />

      <main className="rcp-main">
        <section className="rcp-section" aria-labelledby="projects-heading">
          <SectionHeader
            id="projects-heading"
            title="Completed work"
            intro="Each project shows the problem, what we built and how. Some have public source code; others are shown with photos and a description only."
          />

          {categories.length > 2 && (
            <div className="rce-filters" role="group" aria-label="Filter projects by category">
              {categories.map((name) => (
                <button
                  key={name}
                  type="button"
                  className="rce-chip"
                  aria-pressed={category === name}
                  onClick={() => setCategory(name)}
                >
                  {name}
                </button>
              ))}
            </div>
          )}

          {shown.length > 0 ? (
            <div className="rce-grid">
              {shown.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          ) : (
            <p className="rce-empty">New projects are being added. In the meantime, tell us what you need built.</p>
          )}
        </section>

        <section className="rcp-section">
          <CtaBand
            title="Have something you need built?"
            text="Choose a service, describe your project and upload your files. We will confirm the scope and price with you before any work starts."
          >
            <ActionLink to={SERVICES_HUB_PATH} variant="primary">
              Request a Service
            </ActionLink>
            <ActionLink to={SERVICES.printing.path} variant="secondary">
              Submit Your Own Design
            </ActionLink>
          </CtaBand>
        </section>
      </main>

      <SharedFooter />
    </div>
  );
}
