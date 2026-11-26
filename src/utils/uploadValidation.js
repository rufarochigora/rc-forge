// src/utils/uploadValidation.js
//
// Pure validation for the service-request form (no React, no DOM), so the same
// rules are easy to read and to test. The backend repeats the file checks
// because a browser can always be bypassed; this layer exists to give the
// customer instant, specific feedback before anything is uploaded.

import { FILE_TYPES, UPLOAD_LIMITS } from '../config/engineering.js';

const MB = 1024 * 1024;

export function getExtension(fileName = '') {
  const dot = fileName.lastIndexOf('.');
  return dot < 0 ? '' : fileName.slice(dot + 1).toLowerCase();
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < MB) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / MB).toFixed(1)} MB`;
}

/**
 * Check the files currently selected.
 * @param {{name:string,size:number}[]} files
 * @param {{needsModelFile?:boolean, filesRequired?:boolean}} service
 * @returns {{ok:boolean, errors:string[], perFile:Record<string,string>, totalBytes:number, willAttach:boolean}}
 */
export function validateFiles(files, service = {}, limits = UPLOAD_LIMITS, types = FILE_TYPES) {
  const errors = [];
  const perFile = {};
  const maxFileBytes = limits.maxFileMB * MB;
  const maxTotalBytes = limits.maxTotalMB * MB;
  let totalBytes = 0;

  if (files.length > limits.maxFiles) {
    errors.push(`You can upload up to ${limits.maxFiles} files at once (you selected ${files.length}).`);
  }

  files.forEach((file, index) => {
    const key = `${index}:${file.name}`;
    const ext = getExtension(file.name);
    totalBytes += file.size;

    if (!ext || !(ext in types)) {
      perFile[key] = ext
        ? `".${ext}" files are not accepted. Please convert it to a supported format.`
        : 'This file has no extension, so we cannot tell what it is.';
    } else if (file.size === 0) {
      perFile[key] = 'This file is empty.';
    } else if (file.size > maxFileBytes) {
      perFile[key] = `Too large (${formatBytes(file.size)}). The limit is ${limits.maxFileMB} MB per file.`;
    }
  });

  if (totalBytes > maxTotalBytes) {
    errors.push(`The files add up to ${formatBytes(totalBytes)}. The limit is ${limits.maxTotalMB} MB per request.`);
  }

  const goodFiles = files.filter((file, index) => !perFile[`${index}:${file.name}`]);

  if (service.filesRequired && files.length === 0) {
    errors.push('Please upload your design file.');
  } else if (service.needsModelFile && !goodFiles.some((file) => types[getExtension(file.name)] === 'model')) {
    errors.push('Please include at least one model file (STL, 3MF, OBJ or STEP).');
  }

  const hasFileProblems = Object.keys(perFile).length > 0;

  return {
    ok: errors.length === 0 && !hasFileProblems,
    errors,
    perFile,
    totalBytes,
    willAttach: totalBytes <= limits.emailAttachMB * MB,
  };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** @returns {Record<string,string>} field -> message (empty object when valid) */
export function validateFields(values, service = {}, today = new Date()) {
  const errors = {};
  const name = (values.name || '').trim();
  const whatsappDigits = (values.whatsapp || '').replace(/[^\d]/g, '');
  const email = (values.email || '').trim();
  const title = (values.projectTitle || '').trim();
  const description = (values.description || '').trim();

  if (name.length < 2) errors.name = 'Please enter your name.';
  if (whatsappDigits.length < 8 || whatsappDigits.length > 15) {
    errors.whatsapp = 'Enter a WhatsApp number with country code, e.g. +263 77 123 4567.';
  }
  if (email && !EMAIL_RE.test(email)) errors.email = 'That email address does not look right.';
  if (title.length < 3) errors.projectTitle = 'Give your project a short title.';
  if (description.length < 20) errors.description = 'Please describe what you need in at least a couple of sentences.';

  if (values.requestedDate) {
    const picked = new Date(`${values.requestedDate}T00:00:00`);
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (Number.isNaN(picked.getTime())) errors.requestedDate = 'Enter a valid date.';
    else if (picked < startOfToday) errors.requestedDate = 'The date cannot be in the past.';
  }

  if (service.id === 'printing') {
    const quantity = Number(values.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000) {
      errors.quantity = 'Enter a whole number between 1 and 1000.';
    }
  }

  if (!values.consent) errors.consent = 'Please confirm how we may use your files.';

  return errors;
}
