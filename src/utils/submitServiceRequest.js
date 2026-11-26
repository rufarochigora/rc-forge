// src/utils/submitServiceRequest.js
//
// Sends a service request (with files) to the Apps Script web app and turns
// whatever comes back into one predictable shape for the UI.
//
// Duplicate protection: each form attempt carries a `submissionKey` that is
// kept in sessionStorage until the backend has recorded the request. If the
// connection drops and the customer presses Submit again, the same key is
// sent, and the backend returns the request it already recorded instead of
// creating a second row.

import { APPS_SCRIPT_URL } from '../config/engineering';

const KEY_PREFIX = 'rc-eng-submission-';

function newKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `k-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export function getSubmissionKey(serviceId) {
  try {
    const stored = sessionStorage.getItem(KEY_PREFIX + serviceId);
    if (stored) return stored;
    const created = newKey();
    sessionStorage.setItem(KEY_PREFIX + serviceId, created);
    return created;
  } catch {
    return newKey();
  }
}

export function clearSubmissionKey(serviceId) {
  try {
    sessionStorage.removeItem(KEY_PREFIX + serviceId);
  } catch {
    /* nothing to clear */
  }
}

function readAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.onload = () => {
      const result = String(reader.result || '');
      resolve(result.slice(result.indexOf(',') + 1));
    };
    reader.readAsDataURL(file);
  });
}

/**
 * @returns {Promise<{
 *   kind: 'recorded' | 'rejected' | 'network',
 *   requestId?: string, duplicate?: boolean,
 *   emailStatus?: string, fileDelivery?: string, customerEmail?: string,
 *   message?: string, errors?: string[]
 * }>}
 */
export async function submitServiceRequest({ service, values, files, submissionKey, extra = {} }) {
  let encodedFiles;
  try {
    encodedFiles = await Promise.all(
      files.map(async (file) => ({
        name: file.name,
        type: file.type || 'application/octet-stream',
        size: file.size,
        data: await readAsBase64(file),
      })),
    );
  } catch (err) {
    return { kind: 'rejected', message: err.message, errors: [err.message] };
  }

  const payload = {
    action: 'engineeringRequest',
    token: import.meta.env.VITE_ORDER_TOKEN,
    submissionKey,
    serviceId: service.id,
    service: service.code,
    name: values.name.trim(),
    email: (values.email || '').trim(),
    whatsapp: values.whatsapp.trim(),
    organisation: (values.organisation || '').trim(),
    projectTitle: values.projectTitle.trim(),
    description: values.description.trim(),
    requestedDate: values.requestedDate || '',
    extra,
    website: values.website || '', // honeypot: real visitors never fill this
    files: encodedFiles,
  };

  let body;
  try {
    // No Content-Type header on purpose: it keeps this a "simple" request, so
    // the browser doesn't send a CORS preflight that Apps Script can't answer.
    // This matches how the shop already posts orders.
    const response = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      body: JSON.stringify(payload),
      redirect: 'follow',
    });
    body = await response.json();
  } catch {
    return {
      kind: 'network',
      message:
        'We could not reach the server, so we do not know whether your request went through. Press Submit again: we will not create a duplicate.',
    };
  }

  if (body && body.success && body.requestId) {
    return {
      kind: 'recorded',
      requestId: body.requestId,
      duplicate: Boolean(body.duplicate),
      emailStatus: body.emailStatus,
      fileDelivery: body.fileDelivery,
      customerEmail: body.customerEmail,
    };
  }

  return {
    kind: 'rejected',
    message: (body && body.message) || 'Your request could not be processed. Please check the form and try again.',
    errors: (body && body.errors) || [],
  };
}
