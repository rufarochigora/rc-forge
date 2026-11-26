// src/config/engineering.js
//
// One place for everything about the Engineering Prototyping & 3D Printing
// request journey: the three services, upload limits, allowed file types and
// the Apps Script endpoint. Change a price, a limit or an extension here and
// the pages, the form and the client-side validation all follow.
//
// IMPORTANT: the Apps Script backend (apps-script/EngineeringService.gs) has
// its own copy of the limits and the extension list, because the browser can
// never be trusted to enforce them. If you change a limit here, change it in
// the CONFIG block at the top of that file too.

/** Same web-app URL the shop and the order tracker already use. */
export const APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbzQmvVJDWTwDrdfwEiCSR--GsM6fpdoObVmRJU7ZDd84o1zv8_Planz1sFpX8HtoIe0FQ/exec';

export const SERVICES_HUB_PATH = '/prototype-services';
export const PROJECTS_PATH = '/projects';

/**
 * `code` is what the backend writes to the "Requested Service" column and what
 * appears in the email subject, so keep it stable once real requests exist.
 */
export const SERVICES = {
  standard: {
    id: 'standard',
    code: 'Standard Engineering Prototype',
    subjectLabel: 'Prototype Request',
    title: 'Standard Engineering Prototype',
    path: '/prototype-services/standard',
    basePrice: 35,
    priceLabel: 'From US$35',
    summary:
      'A working engineering prototype built to your brief: electronics, embedded firmware, wiring and assembly.',
    priceNote:
      'US$35 is the base price. The final price depends on the confirmed scope and any extra charges we agree with you before work starts.',
    includes: [
      'Review of your brief and a scope confirmation',
      'Prototype build and basic functional testing',
      'Short handover notes',
    ],
    filesRequired: false,
    needsModelFile: false,
    fileHint: 'Optional: sketches, circuit diagrams, PDFs, reference photos or CAD files.',
  },
  premium: {
    id: 'premium',
    code: 'Premium Custom 3D-Printed Prototype',
    subjectLabel: 'Premium Prototype Request',
    title: 'Premium Custom 3D-Printed Prototype',
    path: '/prototype-services/premium',
    basePrice: 45,
    priceLabel: 'From US$45',
    summary:
      'Custom design plus 3D-printed fabrication: we design the part or enclosure around your requirements and print the prototype.',
    priceNote:
      'US$45 is the base price. The final price depends on technical feasibility, the agreed scope and any additional charges we confirm with you first.',
    includes: [
      'Custom design to your dimensions and requirements',
      '3D-printed prototype fabrication',
      'Feasibility check before we start',
    ],
    filesRequired: false,
    needsModelFile: false,
    fileHint: 'Optional: dimensions, drawings, sketches, reference images or existing models.',
  },
  printing: {
    id: 'printing',
    code: '3D Printing Only',
    subjectLabel: '3D Printing Request',
    title: '3D Printing Only',
    path: '/3d-printing',
    basePrice: null,
    priceLabel: 'Quoted per job',
    summary: 'Already have a design? Upload it and we will print it. Pricing depends on material, size and quantity.',
    priceNote: 'We quote after reviewing your file. Nothing is charged until you agree the price.',
    includes: ['File check for printability', 'Printing in your chosen material and colour', 'Collection or delivery arranged with you'],
    filesRequired: true,
    needsModelFile: true,
    fileHint: 'Upload your model as STL, 3MF, OBJ or STEP.',
  },
};

export const SERVICE_LIST = [SERVICES.standard, SERVICES.premium, SERVICES.printing];

/** Printing-only extras (written into the sheet's "Extra Details" column). */
export const PRINT_MATERIALS = ['PLA', 'PETG', 'ABS', 'TPU (flexible)', 'Not sure, advise me'];

// ── Uploads ────────────────────────────────────────────────────────────────

export const UPLOAD_LIMITS = {
  maxFileMB: 20, // per file
  maxTotalMB: 30, // all files in one request
  maxFiles: 8,
  /**
   * Up to this total the files are attached to the notification email. Above
   * it they are stored in the restricted Drive folder and the email carries
   * access-controlled links instead. (Gmail's hard limit is 25 MB per message
   * and attachments grow by roughly a third when encoded, so this stays well
   * below it.)
   */
  emailAttachMB: 15,
};

/** Extension -> group. `model` extensions satisfy the 3D-printing "needs a model file" rule. */
export const FILE_TYPES = {
  stl: 'model',
  '3mf': 'model',
  obj: 'model',
  step: 'model',
  stp: 'model',
  iges: 'model',
  igs: 'model',
  sldprt: 'model',
  sldasm: 'model',
  ipt: 'model',
  iam: 'model',
  f3d: 'model',
  fcstd: 'model',
  dxf: 'drawing',
  dwg: 'drawing',
  pdf: 'drawing',
  jpg: 'image',
  jpeg: 'image',
  png: 'image',
  txt: 'document',
  csv: 'document',
  docx: 'document',
  xlsx: 'document',
  ino: 'document',
};

export const ACCEPT_ATTRIBUTE = Object.keys(FILE_TYPES)
  .map((ext) => `.${ext}`)
  .join(',');

export const ACCEPTED_FORMATS_TEXT =
  'STL, 3MF, OBJ, STEP/STP, IGES, DXF/DWG, PDF, JPG, PNG, TXT, CSV, DOCX, XLSX';

/** Where customers can reach us when something goes wrong with a request. */
export const SUPPORT_EMAIL = 'rcforge.customerservice@gmail.com';
