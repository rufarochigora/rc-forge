// src/PrototypeServices.jsx
//
// /prototype-services : the Engineering Prototyping and 3D Printing Services
// page. Customers pick one of the three services here (or arrive from a
// project card's "Request a Similar Project" with ?ref=<slug>).

import React from 'react';
import { useSearchParams } from 'react-router-dom';
import SharedFooter from './SharedFooter';
import PageHero from './components/power/PageHero';
import SectionHeader from './components/power/SectionHeader';
import CtaBand from './components/power/CtaBand';
import ActionLink from './components/power/ActionLink';
import { usePageMeta } from './hooks/usePageMeta';
import { PROJECTS } from './data/projects';
import { PROJECTS_PATH, SERVICE_LIST, SERVICES_HUB_PATH } from './config/engineering';
import './styles/power-infrastructure.css';
import './styles/engineering.css';

export default function PrototypeServices() {
  usePageMeta({
    title: 'Engineering Prototyping & 3D Printing Services | RC Forge Zimbabwe',
    description:
      'Standard engineering prototypes from US$35, premium custom 3D-printed prototypes from US$45, and 3D printing of your own design. Upload your files and request a service online.',
    path: SERVICES_HUB_PATH,
  });

  const [params] = useSearchParams();
  const ref = params.get('ref');
  const referenceProject = ref ? PROJECTS.find((p) => p.slug === ref && p.published) || null : null;
  const withRef = (path) => (referenceProject ? `${path}?ref=${encodeURIComponent(referenceProject.slug)}` : path);

  return (
    <div className="rcp-page">
      <PageHero
        crumbs={[{ label: 'Prototype Services' }]}
        title="Engineering Prototyping & 3D Printing Services"
        subtitle="Students, researchers, startups and companies: tell us what you need built, upload your files, and we confirm the scope and price with you before any work starts."
        actions={
          <ActionLink to={PROJECTS_PATH} variant="secondary">
            See our engineering projects
          </ActionLink>
        }
      />

      <main className="rcp-main">
        {referenceProject && (
          <p className="rce-ref rce-ref--page">
            You are asking about a project similar to <strong>{referenceProject.title}</strong>. Choose the service that fits
            best.
          </p>
        )}

        <section className="rcp-section" aria-labelledby="choose">
          <SectionHeader id="choose" title="Choose a service" intro="Prices are base prices. The final price is agreed with you before work begins." />
          <div className="rce-services">
            {SERVICE_LIST.map((service) => (
              <article key={service.id} className="rce-service">
                <p className="rce-service-price">{service.priceLabel}</p>
                <h3>{service.title}</h3>
                <p className="rce-text">{service.summary}</p>
                <ul className="rce-bullets">
                  {service.includes.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <div className="rce-service-action">
                  <ActionLink to={withRef(service.path)} variant="brand" aria-label={`Request: ${service.title}`}>
                    {service.id === 'printing' ? 'Submit Your Own Design' : 'Request this service'}
                  </ActionLink>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="rcp-section" aria-labelledby="how">
          <SectionHeader id="how" title="How it works" />
          <ol className="rce-how">
            <li><strong>Request</strong><span>Fill in the form and upload your files.</span></li>
            <li><strong>Review</strong><span>We check your brief, files and feasibility.</span></li>
            <li><strong>Confirm</strong><span>We agree scope and price with you on WhatsApp.</span></li>
            <li><strong>Build</strong><span>We make it and arrange collection or delivery.</span></li>
          </ol>
        </section>

        <section className="rcp-section">
          <CtaBand
            title="Not sure which service you need?"
            text="Look at what we have built, or describe your idea in the Standard Prototype form and we will advise."
          >
            <ActionLink to={PROJECTS_PATH} variant="primary">
              View our projects
            </ActionLink>
          </CtaBand>
        </section>
      </main>

      <SharedFooter />
    </div>
  );
}
