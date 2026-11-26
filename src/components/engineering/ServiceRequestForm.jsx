// src/components/engineering/ServiceRequestForm.jsx
//
// One form for all three services. What differs (the files rule, the extra
// 3D-printing fields) comes from the service definition in
// config/engineering.js, so the three journeys can't drift apart.

import React, { useId, useRef, useState } from 'react';
import FileDropzone from './FileDropzone';
import RequestResult from './RequestResult';
import { PRINT_MATERIALS } from '../../config/engineering';
import { validateFields, validateFiles } from '../../utils/uploadValidation';
import { clearSubmissionKey, getSubmissionKey, submitServiceRequest } from '../../utils/submitServiceRequest';

const EMPTY = {
  name: '',
  whatsapp: '',
  email: '',
  organisation: '',
  projectTitle: '',
  description: '',
  requestedDate: '',
  quantity: '1',
  material: PRINT_MATERIALS[0],
  colour: '',
  consent: false,
  website: '',
};

function Field({ id, label, error, hint, optional, children }) {
  return (
    <div className="rce-field" data-invalid={error ? '' : undefined}>
      <label htmlFor={id} className="rce-label-text">
        {label}
        {optional && <span className="rce-optional"> (optional)</span>}
      </label>
      {children}
      {hint && !error && <p className="rce-hint">{hint}</p>}
      {error && (
        <p className="rce-fielderror" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ServiceRequestForm({ service, referenceProject }) {
  const uid = useId();
  const id = (name) => `${uid}-${name}`;
  const topRef = useRef(null);

  const [values, setValues] = useState(() => ({
    ...EMPTY,
    projectTitle: referenceProject ? `Similar to: ${referenceProject.title}` : '',
  }));
  const [files, setFiles] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | submitting
  const [banner, setBanner] = useState(null); // { tone, text }
  const [result, setResult] = useState(null);
  const [sentWith, setSentWith] = useState({ hadFiles: false, email: '' });

  const fileCheck = validateFiles(files, service);

  const set = (name) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (submitted) {
      // re-validate live once the customer has tried to submit
      setFieldErrors(validateFields({ ...values, [name]: value }, service));
    }
  };

  const reset = () => {
    setValues({ ...EMPTY });
    setFiles([]);
    setFieldErrors({});
    setSubmitted(false);
    setBanner(null);
    setResult(null);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (status === 'submitting') return;

    setSubmitted(true);
    const errors = validateFields(values, service);
    setFieldErrors(errors);
    const check = validateFiles(files, service);

    if (Object.keys(errors).length > 0 || !check.ok) {
      setBanner({ tone: 'error', text: 'Please fix the highlighted items and submit again.' });
      requestAnimationFrame(() => {
        const first = document.querySelector('.rce-form [data-invalid] input, .rce-form [data-invalid] textarea, .rce-form [data-invalid] select, .rce-form [data-invalid] button');
        first?.focus();
      });
      return;
    }

    setBanner(null);
    setStatus('submitting');

    const extra = {};
    if (service.id === 'printing') {
      extra.quantity = Number(values.quantity);
      extra.material = values.material;
      extra.colour = values.colour.trim();
    }
    if (referenceProject) extra.referenceProject = referenceProject.title;

    const outcome = await submitServiceRequest({
      service,
      values,
      files,
      extra,
      submissionKey: getSubmissionKey(service.id),
    });

    setStatus('idle');

    if (outcome.kind === 'recorded') {
      clearSubmissionKey(service.id);
      setSentWith({ hadFiles: files.length > 0, email: values.email.trim() });
      setResult(outcome);
      requestAnimationFrame(() => {
        const el = document.getElementById('request-result');
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el?.focus();
      });
      return;
    }

    // Not recorded: keep the form (and the submission key, for network errors) so a retry is safe.
    setBanner({
      tone: 'error',
      text:
        outcome.kind === 'network'
          ? outcome.message
          : [outcome.message, ...(outcome.errors || [])].filter(Boolean).join(' '),
    });
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  if (result) {
    return (
      <RequestResult result={result} service={service} hadFiles={sentWith.hadFiles} email={sentWith.email} onReset={reset} />
    );
  }

  const busy = status === 'submitting';

  return (
    <form className="rce-form" onSubmit={onSubmit} noValidate aria-busy={busy}>
      <div ref={topRef} />
      {banner && (
        <p className="rce-banner" data-tone={banner.tone} role="alert">
          {banner.text}
        </p>
      )}

      {referenceProject && (
        <p className="rce-ref">
          You are asking for something similar to <strong>{referenceProject.title}</strong>.
        </p>
      )}

      <fieldset className="rce-fieldset" disabled={busy}>
        <legend>About you</legend>
        <div className="rce-row">
          <Field id={id('name')} label="Full name" error={fieldErrors.name}>
            <input id={id('name')} type="text" autoComplete="name" value={values.name} onChange={set('name')}
              aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? `${id('name')}-error` : undefined} />
          </Field>
          <Field id={id('whatsapp')} label="WhatsApp number" error={fieldErrors.whatsapp} hint="Include the country code. We reply here to confirm scope and price.">
            <input id={id('whatsapp')} type="tel" inputMode="tel" autoComplete="tel" placeholder="+263 77 123 4567" value={values.whatsapp}
              onChange={set('whatsapp')} aria-invalid={Boolean(fieldErrors.whatsapp)} aria-describedby={fieldErrors.whatsapp ? `${id('whatsapp')}-error` : undefined} />
          </Field>
        </div>
        <div className="rce-row">
          <Field id={id('email')} label="Email" optional error={fieldErrors.email} hint="If you give one, we send you a confirmation.">
            <input id={id('email')} type="email" autoComplete="email" value={values.email} onChange={set('email')}
              aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? `${id('email')}-error` : undefined} />
          </Field>
          <Field id={id('organisation')} label="University or company" optional>
            <input id={id('organisation')} type="text" autoComplete="organization" value={values.organisation} onChange={set('organisation')} />
          </Field>
        </div>
      </fieldset>

      <fieldset className="rce-fieldset" disabled={busy}>
        <legend>Your project</legend>
        <Field id={id('projectTitle')} label="Project title" error={fieldErrors.projectTitle}>
          <input id={id('projectTitle')} type="text" value={values.projectTitle} onChange={set('projectTitle')}
            aria-invalid={Boolean(fieldErrors.projectTitle)} aria-describedby={fieldErrors.projectTitle ? `${id('projectTitle')}-error` : undefined} />
        </Field>
        <Field id={id('description')} label="Project description" error={fieldErrors.description}
          hint="What should it do? Sizes, materials, power, deadlines or anything else we should know.">
          <textarea id={id('description')} rows={6} value={values.description} onChange={set('description')}
            aria-invalid={Boolean(fieldErrors.description)} aria-describedby={fieldErrors.description ? `${id('description')}-error` : undefined} />
        </Field>

        {service.id === 'printing' && (
          <div className="rce-row rce-row--3">
            <Field id={id('quantity')} label="Quantity" error={fieldErrors.quantity}>
              <input id={id('quantity')} type="number" min="1" max="1000" step="1" inputMode="numeric" value={values.quantity}
                onChange={set('quantity')} aria-invalid={Boolean(fieldErrors.quantity)} aria-describedby={fieldErrors.quantity ? `${id('quantity')}-error` : undefined} />
            </Field>
            <Field id={id('material')} label="Material">
              <select id={id('material')} value={values.material} onChange={set('material')}>
                {PRINT_MATERIALS.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </Field>
            <Field id={id('colour')} label="Colour" optional>
              <input id={id('colour')} type="text" value={values.colour} onChange={set('colour')} />
            </Field>
          </div>
        )}

        <Field id={id('requestedDate')} label="Date you need it by" optional error={fieldErrors.requestedDate}>
          <input id={id('requestedDate')} type="date" value={values.requestedDate} onChange={set('requestedDate')}
            aria-invalid={Boolean(fieldErrors.requestedDate)} aria-describedby={fieldErrors.requestedDate ? `${id('requestedDate')}-error` : undefined} />
        </Field>
      </fieldset>

      <fieldset className="rce-fieldset" disabled={busy}>
        <legend>Files</legend>
        <FileDropzone files={files} onChange={setFiles} check={fileCheck} hint={service.fileHint} disabled={busy} />
      </fieldset>

      {/* Honeypot: hidden from people, tempting to bots. */}
      <div className="rce-honeypot" aria-hidden="true">
        <label>
          Website
          <input type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} />
        </label>
      </div>

      <div className="rce-field" data-invalid={fieldErrors.consent ? '' : undefined}>
        <label className="rce-check">
          <input type="checkbox" checked={values.consent} onChange={set('consent')} disabled={busy}
            aria-invalid={Boolean(fieldErrors.consent)} aria-describedby={fieldErrors.consent ? `${id('consent')}-error` : undefined} />
          <span>
            I understand RC Forge will use my files and details only to assess and complete this request, and will not
            show my designs publicly without my permission.
          </span>
        </label>
        {fieldErrors.consent && (
          <p className="rce-fielderror" id={`${id('consent')}-error`} role="alert">
            {fieldErrors.consent}
          </p>
        )}
      </div>

      <button type="submit" className="rcp-btn rcp-btn--primary rce-submit" disabled={busy}>
        {busy ? (files.length > 0 ? 'Uploading and sending…' : 'Sending…') : `Submit ${service.title} request`}
      </button>
      <p className="rce-hint">{service.priceNote}</p>
    </form>
  );
}
