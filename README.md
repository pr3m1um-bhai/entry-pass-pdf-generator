# EntryPass Studio — Entry Pass PDF Generator

A complete, frontend-only website for creating professional event entry passes.
Fill in a form, upload a participant photo and organization logo, preview the
pass live, and download a high-quality **A5 landscape PDF** with a real,
scannable QR code.

**100% frontend-only.** No backend, no database, no sign-up, no API keys, no
tracking. Everything — including PDF generation — happens inside the visitor's
browser. Photos and participant details are never uploaded anywhere.

## Features

- Live preview that matches the downloaded PDF exactly
- Full event, participant, guest, payment, accommodation, and branding fields
- Participant photo + organization logo upload (JPG, PNG, WebP) with replace/remove
- Automatic "Total Admit Persons" calculation (participant 1, spouse +1,
  parents +2, children +1, driver +1) with manual override
- Payment status (Approved / Verified / Pending / Unpaid) with matching colors
- Custom navy + gold branding colors
- Real QR code with three content modes: Participant Info, Custom URL, Custom Text
- High-resolution PDF download (above 300 DPI at A5 size), filename like
  `MD_DEMO_PARTICIPANT_QCSC-P24-0001.pdf`
- **Bulk Generate from CSV**: upload a participant list and create every pass
  at once — one multi-page PDF (one A5 page per participant) or a ZIP of
  individual PDFs, with per-row validation, a preview table, and optional
  per-participant photos matched by file name
- Print button (opens the PDF in a new tab for printing)
- Sample Data button with fictional demo data
- Required-field validation with clear error messages
- Form text is remembered in the browser (localStorage) so a refresh does not
  erase work; photos are **not** saved, by design. "Clear All Data" wipes
  everything.
- Fully responsive: form + preview side by side on desktop, stacked on mobile

## Tech stack

- Next.js 14 (App Router) with static export (`output: "export"`)
- TypeScript, Tailwind CSS 3, Lucide icons
- html2canvas + jsPDF for PDF generation, `qrcode` for QR codes, JSZip for
  the bulk ZIP download, and a small built-in CSV parser (no CSV library)
- System font stack (no web-font downloads, so builds work offline)

## Run it on your own computer (localhost preview)

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev
```

Then open **http://localhost:3000** in your browser.

To preview the exact production build (the same files Vercel will serve):

```bash
npm install
npm run build
npx serve out -l 4173
```

Then open **http://localhost:4173**. (Any static file server works, e.g.
`python3 -m http.server 4173 --directory out`.)

## Deploy: GitHub + Vercel (free)

### Step 1 — Put the project on GitHub

**Option A: GitHub website (no command line)**

1. Go to [github.com](https://github.com) and sign in (create a free account
   if you don't have one).
2. Click the **+** icon (top right) → **New repository**.
3. Name it, for example, `entry-pass-pdf-generator`. Keep it **Public** or
   **Private** — both work with Vercel. Do **not** tick "Add a README file".
4. Click **Create repository**.
5. On the next page, click **uploading an existing file**.
6. Unzip this project on your computer, open the `entry-pass-pdf-generator`
   folder, select **all files and folders inside it** (including `src`,
   `package.json`, etc. — but not `node_modules` if present), and drag them
   into the GitHub upload area.
7. Click **Commit changes**.

**Option B: Git command line**

```bash
cd entry-pass-pdf-generator
git init
git add .
git commit -m "Entry Pass PDF Generator"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/entry-pass-pdf-generator.git
git push -u origin main
```

(Create the empty repository on GitHub first, as in Option A steps 1–4.)

### Step 2 — Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with your GitHub account.
2. Click **Add New… → Project**.
3. Find `entry-pass-pdf-generator` in the list and click **Import**.
4. Vercel automatically detects **Next.js**. Leave every setting as it is:
   - Framework Preset: **Next.js**
   - Build Command: default (`next build`)
   - Output Directory: default
   - Environment Variables: **none needed — leave empty**
5. Click **Deploy**.
6. Wait about a minute. Vercel gives you a live link like
   `https://entry-pass-pdf-generator.vercel.app`. Open it — your site is live.

Every time you push a change to GitHub, Vercel redeploys automatically.

## How to use

1. Click **Sample Data** to see a complete example pass.
2. Edit the event and participant fields; the preview updates instantly.
3. Upload the participant photo and organization logo.
4. Choose the QR content (Participant Info, your own URL, or custom text).
5. Click **Download PDF**. The file is named `Name_ParticipantID.pdf`.
6. Use **Print** to open the PDF in a new tab and print it (A5 landscape;
   choose "Actual size" / 100% in the print dialog for exact dimensions).

## Bulk generate (many passes from a CSV)

Scroll to **Bulk Generate from CSV** (or click the **Bulk Generate** button
in the top bar):

1. Set the event details, colors, logo and QR settings in the form first —
   they are shared by every bulk pass.
2. Click **Download Sample CSV** to get the template (or **Try Sample Data**
   to see it work immediately), fill in your participants in Excel / Google
   Sheets, and save/export as CSV.
3. Click **Upload CSV** and pick your file. The app checks every row and
   shows how many are valid, lists any row errors (those rows are skipped),
   and previews the participants in a table.
4. (Optional, for photos) Click **Upload Photos (or ZIP)** and pick the
   participant photo files, or one ZIP containing them. Name each photo
   with the participant's ID (e.g. `QCSC-P24-1001.jpg`); the registration
   number or full name also works, or write the exact file name in the CSV
   `photo` column. The table shows a thumbnail for every matched photo and
   warns about photos that matched nobody. Photos are downscaled in the
   browser and never uploaded anywhere.
5. Click **Generate Bulk PDF** to download one PDF with one A5 page per
   participant (`Entry_Passes_Bulk_12.pdf`), or **Download Individual PDFs
   (ZIP)** for one PDF file per participant.

### CSV columns

| Column | Required | Notes |
| --- | --- | --- |
| `fullName` | Yes | Participant's full name |
| `participantId` | Yes | Must be unique per row |
| `registrationNumber` | Yes | Registration number |
| `batch` | No | e.g. `Batch 2024` |
| `department` | No | e.g. `Science` |
| `mobile` | No | Phone number as text |
| `tshirtSize` | No | XS, S, M, L, XL, XXL or XXXL |
| `bloodGroup` | No | A+, A-, B+, B-, AB+, AB-, O+ or O- |
| `spouseAttending` | No | yes/no, true/false or 1/0 |
| `parentsAttending` | No | yes/no, true/false or 1/0 |
| `childrenAttending` | No | yes/no, true/false or 1/0 |
| `personalDriver` | No | yes/no, true/false or 1/0 |
| `accommodation` | No | Not Requested / Requested / Confirmed, or your own text |
| `paymentStatus` | No | approved, verified, pending or unpaid (blank uses the form's setting) |
| `totalAdmit` | No | Optional override for Total Admit Persons (whole number 1–50); blank = auto-calculated from the guest columns |
| `photo` | No | Photo file name for this participant (e.g. `QCSC-P24-1001.jpg`). If blank, photos still match by Participant ID, Registration No, or full name |

Total Admit is auto-calculated (participant 1, spouse +1, parents +2,
children +1, driver +1) unless `totalAdmit` overrides it. In QR
**Participant Info** mode every pass gets its own QR code with that
participant's name/ID/registration. In **Custom URL** or **Custom Text**
mode you can put `{id}`, `{reg}` or `{name}` in the URL/text and each pass
will substitute that participant's values (e.g.
`https://example.com/verify?id={id}`).

## Important limitations (please read)

- **The QR code is plain text/URL only.** Scanning it shows the text you
  chose. It does **not** connect to any online verification system — this app
  has no server or database, so there is nothing to verify against. Do not
  present it as an online-verified credential. If you need real gate
  verification, point the QR (Custom URL mode) at your own verification page
  and check IDs there.
- **Photos are not saved.** By design, uploaded photos and logos exist only
  in the current browser session. After a refresh you must re-upload them.
  Text fields are remembered until you press **Clear All Data**.
- **Bulk photos are matched by file name.** Upload photos named with the
  Participant ID (recommended), Registration No, or full name, or set the
  CSV `photo` column. A participant with no matched photo gets the photo
  placeholder — the app shows exactly who matched before you generate.
  Bulk photos are not saved after a refresh; re-upload them if needed. The
  organization logo from the form is shared by all bulk passes.
- **Very large bulk lists take time.** Each pass is rendered one by one in
  your browser, so a list of hundreds will take a few minutes and produce a
  large PDF. Split very large lists into batches if needed.
- **Print size is A5 landscape (210 × 148.5 mm).** On A4 paper, print at
  100% ("Actual size") and trim, or use A5 paper/card.
- **Very long names** are automatically shrunk and, if still too long,
  shortened with "…" so the layout never breaks.

## Project structure

```
src/
  app/
    layout.tsx        Page shell + metadata
    page.tsx          Dashboard (form + preview + actions)
    globals.css       Tailwind + PDF-rendering safeguards
    icon.svg          Favicon
  components/
    ParticipantForm.tsx    All form sections and fields
    BulkGenerate.tsx       CSV bulk panel: upload, validation, bulk PDF/ZIP
    PDFPreview.tsx         Scaled live preview of the pass
    EntryPassTemplate.tsx  The fixed-size pass design (1240 x 877 px)
    QRCodeGenerator.tsx    QR generation hook + image
    PDFExporter.ts         html2canvas + jsPDF export / print / bulk pages
    ImageUploader.tsx      Browser-only image upload with preview
  lib/
    types.ts          Form types and option lists
    defaults.ts       Default + demo data, totals, QR content, colors
    csv.ts            Small built-in CSV parser (quotes, CRLF, BOM)
    bulk.ts           Bulk CSV mapping, validation, sample CSV, bulk QR
    bulkPhotos.ts     Bulk photo matching (by ID/reg/name), ZIP photos, downscaling
    storage.ts        localStorage save/load (text fields only)
    demoImages.ts     Generated demo photo/logo for Sample Data
sample-participants.csv   Fictional 3-row template for bulk generation
```

## Privacy

No analytics, no tracking, no third-party calls at runtime. The only data
stored is your own form text in your own browser's localStorage, removable
any time with **Clear All Data**.
