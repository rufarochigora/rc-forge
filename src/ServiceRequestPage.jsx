// src/ServiceRequestPage.jsx
//
// The request page for one service. Used by three routes:
//   /prototype-services/standard   /prototype-services/premium   /3d-printing

import React from 'react';
import { useSearchParams } from 'react-router-dom';
import SharedFooter from './SharedFooter';
import PageHero from './components/power/PageHero';
import ActionLink from './components/power/ActionLink';
import ServiceRequestForm from './components/engineering/ServiceRequestForm';
import { usePageMeta } from './hooks/usePageMeta';
import { SERVICE_LIST, SERVICES_HUB_PATH, PROJECTS_PATH } from './config/engineering';
import { PROJECTS } from './data/projects';
import './styles/power-infrastructure.css';
import './styles/engineering.css';

export default function ServiceRequestPage({ service }) {
  usePageMeta({
    title: `${service.title} | RC Forge Zimbabwe`,
    description: service.summary,
    path: service.path,
  });

  const [params] = useSearchParams();
  const ref = params.get('ref');
  // Only a published project can be referenced (draft slugs are ignored).
  const referenceProject = ref ? PROJECTS.find((p) => p.slug === ref && p.published) || null : null;

  const others = SERVICE_LIST.filter((s) => s.id !== service.id);

  return (
    <div className="rcp-page">
      <PageHero
        crumbs={[{ label: 'Prototype Services', to: SERVICES_HUB_PATH }, { label: service.title }]}
        title={service.title}
        subtitle={service.summary}
        note={service.priceNote}
        actions={<span className="rce-price-pill">{service.priceLabel}</span>}
      />

      <main className="rcp-main rce-request">
        <div className="rce-request-grid">
          <ServiceRequestForm key={service.id + (referenceProject?.slug || '')} service={service} referenceProject={referenceProject} />

          <aside className="rce-aside" aria-label="About this service">
            <section>
              <h2>What you get</h2>
              <ul className="rce-bullets">
                {service.includes.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>
            <section>
              <h2>What happens next</h2>
              <ol className="rce-steps">
                <li>You submit this form and get a request ID.</li>
                <li>We review your brief and files.</li>
                <li>We message you on WhatsApp to confirm scope and price.</li>
                <li>Work starts only after you agree.</li>
              </ol>
            </section>
            <section>
              <h2>Your files stay private</h2>
              <p>
                Files you upload go only to the RC Forge team. They are never shown in our project portfolio and are
                never placed in a public repository.
              </p>
            </section>
            <section>
              <h2>Other services</h2>
              <ul className="rce-linklist">
                {others.map((s) => (
                  <li key={s.id}>
                    <ActionLink to={s.path} variant="link-dark">
                      {s.title} · {s.priceLabel}
                    </ActionLink>
                  </li>
                ))}
                <li>
                  <ActionLink to={PROJECTS_PATH} variant="link-dark">
                    See our engineering projects
                  </ActionLink>
                </li>
              </ul>
            </section>
          </aside>
        </div>
      </main>

      <SharedFooter />
    </div>
  );
}
