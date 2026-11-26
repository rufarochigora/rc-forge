// src/components/engineering/RequestResult.jsx
//
// What the customer sees after the backend has recorded their request. The
// wording is driven by what the backend actually reports. In particular, files
// are only described as "emailed" when the backend says the email, with the
// files attached, really went out.

import React from 'react';
import ActionLink from '../power/ActionLink';
import { whatsappUrl } from '../../config/contact';
import { describeResult } from '../../utils/describeResult';

export default function RequestResult({ result, service, hadFiles, email, onReset }) {
  const { good, attention } = describeResult(result, hadFiles, email);
  const needsFollowUp = attention.length > 0;

  const whatsappMessage =
    `Hello RC Forge, I submitted a ${service.title} request on the website.\n` +
    `Request ID: ${result.requestId}\n` +
    `Please can you confirm you have it.`;

  return (
    <section className="rce-result" data-tone={needsFollowUp ? 'attention' : 'ok'} aria-live="polite" tabIndex={-1} id="request-result">
      <h2>{needsFollowUp ? 'Request saved, with one thing to check' : 'Request received'}</h2>
      <p className="rce-result-id">
        Your request ID: <strong>{result.requestId}</strong>
      </p>
      <p>Keep this ID. We will contact you on WhatsApp to confirm the scope and price before any work starts.</p>

      {good.length > 0 && (
        <ul className="rce-result-list">
          {good.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      {attention.length > 0 && (
        <ul className="rce-result-list rce-result-list--attention">
          {attention.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}

      <div className="rcp-actions rce-result-actions">
        <ActionLink href={whatsappUrl(whatsappMessage)} variant={needsFollowUp ? 'primary' : 'outline'}>
          Message us on WhatsApp
        </ActionLink>
        <button type="button" className="rcp-btn rcp-btn--outline" onClick={onReset}>
          Submit another request
        </button>
        <ActionLink to="/projects" variant="link-dark">
          Back to projects
        </ActionLink>
      </div>
    </section>
  );
}
