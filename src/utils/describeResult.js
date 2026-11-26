// src/utils/describeResult.js
//
// Turns what the backend reported into the sentences the customer reads.
// Files are only described as "attached" or "sent" when the backend says the
// email that carried them really went out.

import { SUPPORT_EMAIL } from '../config/engineering.js';

export function describeResult(result, hadFiles, email) {
  const good = [];
  const attention = [];

  if (result.duplicate) {
    good.push('We had already recorded this request, so nothing was duplicated.');
  }

  if (result.emailStatus === 'SENT') {
    good.push('Our team has been notified by email.');
  } else if (result.emailStatus === 'PENDING') {
    // A retry arrived while the first attempt was still being processed.
    good.push('We have your request and it is still being processed. There is no need to submit it again.');
  } else {
    attention.push(
      'Your request is saved, but our email notification did not go through. We can still see your request, and you can speed things up by messaging us on WhatsApp with your request ID.',
    );
  }

  if (hadFiles) {
    switch (result.fileDelivery) {
      case 'ATTACHED':
        if (result.emailStatus === 'SENT') good.push('Your files were attached to the email sent to our team.');
        break;
      case 'LINKS':
        if (result.emailStatus === 'SENT') {
          good.push(
            'Your files were too large to attach to an email. We received them and stored them securely, and our team has restricted links to open them.',
          );
        }
        break;
      case 'FAILED':
        attention.push(
          `We could not store your files. Your request details are saved: please send the files again on WhatsApp, or by email to ${SUPPORT_EMAIL}, quoting your request ID.`,
        );
        break;
      case 'STORED':
        good.push('We received your files and stored them securely. Our team will open them from there.');
        break;
      default:
        break;
    }
  }

  if (email) {
    if (result.customerEmail === 'SENT') good.push(`A confirmation was emailed to ${email}.`);
    else if (result.customerEmail === 'FAILED') {
      attention.push(`We could not email a confirmation to ${email}. Please keep your request ID.`);
    }
  }

  return { good, attention };
}
