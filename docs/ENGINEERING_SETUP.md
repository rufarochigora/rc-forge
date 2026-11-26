# Engineering Projects + Service Requests: setup and acceptance

## 1. Where to drop your pictures and documents

Everything is already wired. Put the file in the folder with exactly this name and it appears; if it is missing the site shows a placeholder (cover) or hides it (gallery, PDF). Use `.jpg` (to use `.png`/`.webp`, change the extension in `src/data/projects.js`). Aim for about 1600 px wide, under 400 KB.

| Project (folder under `public/projects/`) | Files |
|---|---|
| `synapseseed/` | `cover.jpg`, `gallery-1.jpg`, `gallery-2.jpg`, `gallery-3.jpg`, `technical-summary.pdf` |
| `rc-forge-platform/` | `cover.jpg`, `gallery-1.jpg`, `gallery-2.jpg`, `gallery-3.jpg` |
| `smart-insulated-glove/` (draft) | `cover.jpg`, `gallery-1..3.jpg`, `technical-summary.pdf` |
| `substation-monitoring-system/` (draft) | `cover.jpg`, `gallery-1..3.jpg` |

New project: copy the TEMPLATE at the bottom of `src/data/projects.js`, make `public/projects/<slug>/`, drop `cover.jpg` in. Remove a project by deleting its entry or setting `published: false`.

Never put customer files or confidential drawings in `public/`. Everything in it is world-readable.

## 2. Things only you can decide (in `src/data/projects.js`)

* GitHub: I could not reach GitHub from my workspace, so I did not inspect your repositories. Only `rufarochigora/synapseseed` (from your notes) is linked. Add `github: { url, repo }` to any other project, only if that repository is public.
* Descriptions were drafted from your notes. Read them and correct anything.
* `smart-insulated-glove` and `substation-monitoring-system` are `published: false` (university and ZETDC work). They show as "Draft" on your local `npm run dev` only. Set `published: true` once you have permission.

## 3. Backend (Google Apps Script)

1. In your existing Apps Script project add a file with the contents of `apps-script/EngineeringService.gs`.
2. In `doPost`, right after the body is parsed and the token checked, add
   `if (data.action === 'engineeringRequest') { return handleEngineeringRequest_(data); }`
   (use your own variable name for the parsed JSON).
3. Run `engSetup()` once and approve permissions (Sheets, Drive, Mail). It creates the "Engineering Requests" sheet and a private Drive folder shared only with the five recipients, and tells you which account emails will be sent from.
4. Deploy > Manage deployments > edit the existing one > Version: New version. The `/exec` URL stays the same.
5. Sender: mail is sent as the account the deployment runs as. For `rcforge.customerservice@gmail.com`, deploy as that account. Each sheet row records the real sender, and a note is added if it differs.
6. If the script is not attached to your orders spreadsheet, set Script Property `SPREADSHEET_ID`.
7. Limits (20 MB per file, 30 MB total, 8 files, 15 MB email-attachment cap) are in `ENG_CONFIG` and `src/config/engineering.js`. Keep both in step. I could not confirm Apps Script's maximum request size, so test a ~30 MB upload before relying on it. Lower the limits if it fails.

## 4. Acceptance checklist

Automated here: `node --test apps-script/tests/engineering.test.js` (18, fake Google services) and `node --experimental-default-type=module --test tests/engineering-frontend.test.mjs` (7). A Playwright run against a built copy with a mocked backend covered 1-5 and 12 in the browser.

Needs a live run on your deployment (I cannot reach Google):

| # | Test | Where |
|---|---|---|
| 1-3 | Portfolio public; GitHub link opens; still shows with GitHub blocked | browser (checked here with GitHub blocked) |
| 4-6 | Submit Standard, Premium, and 3D printing with an STL/3MF/OBJ | live |
| 7 | New row with `RF-REQ-00000N` in "Engineering Requests" | live |
| 8 | Email reaches all five recipients, subject `RC Forge Prototype Request — RF-REQ-…` | live |
| 9 | Small file arrives as an attachment | live |
| 10 | A file set over 15 MB: no attachment, restricted Drive link works for recipients, not for others | live |
| 11 | "Email Notification Status" and "File Delivery Status" match what happened (try breaking mail by removing a permission) | live |
| 13 | Place a normal order and track it | live |

Do not call the integration finished until the live rows pass.

## 5. Not done

* No "Contact" nav item: the site has no contact page yet.
* No admin screen for failed emails: use the sheet, which keeps every request plus Drive links. A "retry failed" menu is a possible next step.
* The order token is in the browser bundle (existing behaviour), so anyone can post to the endpoint. I added a honeypot and a 5-per-hour limit per WhatsApp number, but it is not real authentication.
