// src/components/engineering/FileDropzone.jsx
//
// File picker with drag-and-drop, a visible list of what has been chosen and
// an immediate, specific message beside any file that will be rejected.

import React, { useId, useRef, useState } from 'react';
import { ACCEPT_ATTRIBUTE, ACCEPTED_FORMATS_TEXT, UPLOAD_LIMITS } from '../../config/engineering';
import { formatBytes } from '../../utils/uploadValidation';

const sameFile = (a, b) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

export default function FileDropzone({ files, onChange, check, hint, disabled }) {
  const inputRef = useRef(null);
  const hintId = useId();
  const [dragging, setDragging] = useState(false);

  const add = (incoming) => {
    const next = [...files];
    Array.from(incoming).forEach((file) => {
      if (!next.some((existing) => sameFile(existing, file))) next.push(file);
    });
    onChange(next);
  };

  const remove = (index) => onChange(files.filter((_, i) => i !== index));

  return (
    <div className="rce-field">
      <span className="rce-label-text" id={`${hintId}-label`}>
        Your files
      </span>

      <div
        className="rce-drop"
        data-dragging={dragging || undefined}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) add(e.dataTransfer.files);
        }}
      >
        <p>
          Drag files here or{' '}
          <button type="button" className="rce-linkbtn" onClick={() => inputRef.current?.click()} disabled={disabled}>
            choose files
          </button>
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT_ATTRIBUTE}
          disabled={disabled}
          aria-labelledby={`${hintId}-label`}
          aria-describedby={hintId}
          className="rce-visually-hidden"
          onChange={(e) => {
            add(e.target.files);
            e.target.value = ''; // allow re-picking the same file after removing it
          }}
        />
        <small id={hintId}>
          {hint} Accepted: {ACCEPTED_FORMATS_TEXT}. Up to {UPLOAD_LIMITS.maxFiles} files, {UPLOAD_LIMITS.maxFileMB} MB each,{' '}
          {UPLOAD_LIMITS.maxTotalMB} MB in total.
        </small>
      </div>

      {files.length > 0 && (
        <ul className="rce-filelist">
          {files.map((file, index) => {
            const problem = check.perFile[`${index}:${file.name}`];
            return (
              <li key={`${file.name}-${file.size}-${file.lastModified}`} data-invalid={problem ? '' : undefined}>
                <span className="rce-filename">{file.name}</span>
                <span className="rce-filesize">{formatBytes(file.size)}</span>
                <button type="button" className="rce-linkbtn" onClick={() => remove(index)} disabled={disabled}>
                  Remove
                </button>
                {problem && (
                  <span className="rce-fielderror" role="alert">
                    {problem}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {files.length > 0 && check.totalBytes > 0 && (
        <p className="rce-hint">
          Total {formatBytes(check.totalBytes)}.{' '}
          {check.willAttach
            ? 'These will be attached to the email sent to our team.'
            : `This is over ${UPLOAD_LIMITS.emailAttachMB} MB, so your files will be stored securely and shared with our team through restricted links instead of email attachments.`}
        </p>
      )}

      {check.errors.map((message) => (
        <p key={message} className="rce-fielderror" role="alert">
          {message}
        </p>
      ))}
    </div>
  );
}
