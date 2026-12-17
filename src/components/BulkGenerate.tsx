"use client";

import { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Archive,
  Camera,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  ImageOff,
  Images,
  Layers,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import JSZip from "jszip";
import type { FormState } from "@/lib/types";
import { passFilename } from "@/lib/defaults";
import {
  SAMPLE_CSV,
  buildBulkQrContent,
  parseBulkCsv,
  type BulkParseResult,
  type BulkParticipant,
} from "@/lib/bulk";
import EntryPassTemplate from "./EntryPassTemplate";
import {
  collectPhotos,
  makeDemoBulkPhoto,
  matchPhotos,
  preloadPhoto,
  unusedPhotos,
  type BulkPhoto,
} from "@/lib/bulkPhotos";
import { makeQrDataUrl } from "./QRCodeGenerator";
import {
  addPassImagePage,
  capturePassImage,
  downloadBlob,
  newPassPdf,
  passPdfBlobFromImage,
} from "./PDFExporter";

interface BulkGenerateProps {
  /** Current form state — event, branding and QR settings are shared. */
  form: FormState;
  logoUrl: string | null;
}

interface Progress {
  mode: "pdf" | "zip";
  current: number;
  total: number;
}

const waitForPaint = async () => {
  await new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  );
  await new Promise((r) => setTimeout(r, 80));
};

export default function BulkGenerate({ form, logoUrl }: BulkGenerateProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [result, setResult] = useState<BulkParseResult | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [bulkForm, setBulkForm] = useState<FormState | null>(null);
  const [bulkQr, setBulkQr] = useState<string | null>(null);
  const [bulkPhotoUrl, setBulkPhotoUrl] = useState<string | null>(null);
  const [photos, setPhotos] = useState<BulkPhoto[]>([]);
  const [photoNote, setPhotoNote] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const bulkRef = useRef<HTMLDivElement>(null);

  const busy = progress !== null;
  const validCount = result?.participants.length ?? 0;

  const matchedPhotos = useMemo(
    () =>
      result && !result.fatalError
        ? matchPhotos(result.participants, photos)
        : new Map<number, BulkPhoto>(),
    [result, photos]
  );
  const unmatchedPhotos = useMemo(
    () =>
      result && !result.fatalError
        ? unusedPhotos(result.participants, photos, matchedPhotos)
        : [],
    [result, photos, matchedPhotos]
  );
  const photoCount = matchedPhotos.size;

  const handleCsvText = (text: string, name: string) => {
    setFileName(name);
    setStatus(null);
    setResult(parseBulkCsv(text, form));
  };

  const handleFile = async (file: File) => {
    try {
      const text = await file.text();
      handleCsvText(text, file.name);
    } catch {
      setResult({
        participants: [],
        errors: [],
        totalRows: 0,
        fatalError: "The file could not be read. Please try again.",
      });
    }
  };

  const handleDownloadSample = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8" });
    downloadBlob(blob, "sample-participants.csv");
  };

  const handleTrySample = () => {
    handleCsvText(SAMPLE_CSV, "sample-participants.csv");
    const parsed = parseBulkCsv(SAMPLE_CSV, form);
    setPhotos(
      parsed.participants.map((p, i) => makeDemoBulkPhoto(p.form.fullName, i))
    );
    setPhotoNote(
      "Demo photos added for the 3 sample participants, so you can see bulk photos working. Upload your own photos to replace them."
    );
  };

  const handlePhotoFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setPhotoBusy(true);
    try {
      const { photos: collected, ignored } = await collectPhotos(files);
      setPhotos((prev) => {
        const byKey = new Map(prev.map((p) => [p.key, p]));
        for (const p of collected) byKey.set(p.key, p);
        return Array.from(byKey.values());
      });
      const parts: string[] = [];
      if (collected.length > 0) {
        parts.push(
          `${collected.length} photo${collected.length === 1 ? "" : "s"} loaded.`
        );
      }
      if (ignored.length > 0) {
        parts.push(`Ignored (not a photo): ${ignored.slice(0, 5).join(", ")}${ignored.length > 5 ? "…" : ""}`);
      }
      setPhotoNote(parts.join(" ") || "No photos were found in that selection.");
    } catch {
      setPhotoNote("Those photos could not be read. Please try again.");
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleClearPhotos = () => {
    setPhotos([]);
    setPhotoNote(null);
  };

  /**
   * Renders every valid participant sequentially through the hidden pass
   * template and hands each captured page image to `onImage`.
   */
  const renderAll = async (
    mode: "pdf" | "zip",
    onImage: (imgData: string, participant: BulkParticipant, index: number) => void
  ) => {
    if (!result || result.participants.length === 0) return;
    const participants = result.participants;
    setStatus(null);
    try {
      for (let i = 0; i < participants.length; i++) {
        setProgress({ mode, current: i + 1, total: participants.length });
        const participant = participants[i];
        const qr = await makeQrDataUrl(buildBulkQrContent(participant.form));
        const photo = matchedPhotos.get(participant.rowNumber) ?? null;
        setBulkForm(participant.form);
        setBulkQr(qr);
        setBulkPhotoUrl(photo ? photo.dataUrl : null);
        await preloadPhoto(photo ? photo.dataUrl : null);
        await waitForPaint();
        if (!bulkRef.current) throw new Error("Bulk template not ready");
        // Scale 2.5 keeps bulk files reasonably sized while staying sharp.
        const imgData = await capturePassImage(bulkRef.current, 2.5);
        onImage(imgData, participant, i);
      }
    } finally {
      setProgress(null);
    }
  };

  const handleGeneratePdf = async () => {
    if (!result || validCount === 0) return;
    try {
      const pdf = newPassPdf();
      await renderAll("pdf", (imgData, _participant, index) => {
        addPassImagePage(pdf, imgData, index === 0);
      });
      downloadBlob(pdf.output("blob"), `Entry_Passes_Bulk_${validCount}.pdf`);
      setStatus(
        `Done — one PDF with ${validCount} pass${validCount === 1 ? "" : "es"} (one A5 page each) was downloaded${photoCount > 0 ? `, with photos on ${photoCount} pass${photoCount === 1 ? "" : "es"}` : ""}.`
      );
    } catch {
      setStatus("Something went wrong while generating the bulk PDF. Please try again.");
    }
  };

  const handleGenerateZip = async () => {
    if (!result || validCount === 0) return;
    try {
      const zip = new JSZip();
      await renderAll("zip", (imgData, participant) => {
        zip.file(passFilename(participant.form), passPdfBlobFromImage(imgData));
      });
      const blob = await zip.generateAsync({ type: "blob" });
      downloadBlob(blob, `Entry_Passes_Bulk_${validCount}.zip`);
      setStatus(
        `Done — a ZIP with ${validCount} individual PDF${validCount === 1 ? "" : "s"} was downloaded.`
      );
    } catch {
      setStatus("Something went wrong while generating the ZIP. Please try again.");
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5">
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-gold">
          <Layers className="h-5 w-5" />
        </span>
        <h2 className="text-base font-bold text-navy">Bulk Generate from CSV</h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
          Many passes in one PDF
        </span>
      </div>
      <p className="mb-4 text-[13px] leading-relaxed text-slate-600">
        Upload a CSV list of participants and generate every pass at once.
        Event details, colors, logo and QR settings come from the form above
        and are shared by all bulk passes. In QR <em>Participant Info</em> mode
        each pass gets its own QR code; in URL/Text mode you can use{" "}
        <code className="rounded bg-slate-100 px-1">{"{id}"}</code>,{" "}
        <code className="rounded bg-slate-100 px-1">{"{reg}"}</code> and{" "}
        <code className="rounded bg-slate-100 px-1">{"{name}"}</code>{" "}
        placeholders for per-participant links. To add{" "}
        <strong>participant photos</strong>, upload the photo files (or one
        ZIP of photos) and name each file with the participant&apos;s ID —
        for example <code className="rounded bg-slate-100 px-1">QCSC-P24-1001.jpg</code>.
        Registration number or full name also works, or write the exact file
        name in the CSV <code className="rounded bg-slate-100 px-1">photo</code>{" "}
        column. Participants without a matched photo get the placeholder.
        Everything still happens in your browser; the CSV and photos are
        never uploaded.
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleDownloadSample}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FileSpreadsheet className="h-4 w-4 text-gold-dark" />
          Download Sample CSV
        </button>
        <button
          type="button"
          onClick={handleTrySample}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FileSpreadsheet className="h-4 w-4 text-gold-dark" />
          Try Sample Data
        </button>
        <label
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-navy px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-navy/90 ${
            busy ? "pointer-events-none opacity-60" : ""
          }`}
        >
          <Upload className="h-4 w-4" />
          Upload CSV
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            disabled={busy}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
              e.target.value = "";
            }}
          />
        </label>
        {fileName && (
          <span className="text-sm text-slate-500">
            File: <span className="font-semibold text-slate-700">{fileName}</span>
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <label
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-navy/30 bg-navy/5 px-3 py-2.5 text-sm font-semibold text-navy transition hover:bg-navy/10 ${
            busy || photoBusy ? "pointer-events-none opacity-60" : ""
          }`}
        >
          {photoBusy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Camera className="h-4 w-4" />
          )}
          Upload Photos (or ZIP)
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*,.zip,application/zip"
            multiple
            className="hidden"
            disabled={busy || photoBusy}
            onChange={(e) => {
              const files = e.target.files ? Array.from(e.target.files) : [];
              if (files.length > 0) void handlePhotoFiles(files);
              e.target.value = "";
            }}
          />
        </label>
        {photos.length > 0 && (
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-sm font-semibold text-sky-700">
              <Images className="h-4 w-4" />
              {photos.length} photo{photos.length === 1 ? "" : "s"} loaded
              {result && !result.fatalError
                ? ` · ${photoCount} matched`
                : ""}
            </span>
            <button
              type="button"
              onClick={handleClearPhotos}
              disabled={busy}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-700 disabled:opacity-60"
            >
              <Trash2 className="h-4 w-4" />
              Clear photos
            </button>
          </>
        )}
        <span className="text-[13px] text-slate-500">
          Name each photo with the Participant ID, e.g.{" "}
          <code className="rounded bg-slate-100 px-1">QCSC-P24-1001.jpg</code>
        </span>
      </div>

      {photoNote && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-3 text-sm text-sky-900">
          <Camera className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{photoNote}</span>
        </div>
      )}

      {result && !result.fatalError && unmatchedPhotos.length > 0 && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {unmatchedPhotos.length} photo{unmatchedPhotos.length === 1 ? "" : "s"} did
            not match any participant — check the file names:{" "}
            {unmatchedPhotos.slice(0, 6).map((p) => p.fileName).join(", ")}
            {unmatchedPhotos.length > 6 ? "…" : ""}
          </span>
        </div>
      )}

      {result?.fatalError && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{result.fatalError}</span>
        </div>
      )}

      {result && !result.fatalError && (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {validCount} valid row{validCount === 1 ? "" : "s"}
            </span>
            {result.errors.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-700">
                <AlertTriangle className="h-4 w-4" />
                {result.errors.length} row{result.errors.length === 1 ? "" : "s"} skipped
              </span>
            )}
            <span className="text-slate-500">
              of {result.totalRows} data row{result.totalRows === 1 ? "" : "s"}
            </span>
            {photos.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 font-semibold text-sky-700">
                <Camera className="h-4 w-4" />
                {photoCount} with photo
                {validCount - photoCount > 0
                  ? ` · ${validCount - photoCount} placeholder`
                  : ""}
              </span>
            )}
          </div>

          {result.errors.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
              <div className="mb-1 font-semibold">
                These rows will be skipped — fix them in the CSV and upload again:
              </div>
              <ul className="list-inside list-disc space-y-0.5">
                {result.errors.map((err) => (
                  <li key={err.rowNumber}>
                    Row {err.rowNumber}: {err.messages.join(" ")}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {validCount > 0 && (
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <div className="max-h-64 overflow-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="sticky top-0 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-3 py-2 font-semibold">#</th>
                      <th className="px-3 py-2 font-semibold">Photo</th>
                      <th className="px-3 py-2 font-semibold">Name</th>
                      <th className="px-3 py-2 font-semibold">Participant ID</th>
                      <th className="px-3 py-2 font-semibold">Registration No</th>
                      <th className="px-3 py-2 font-semibold">Total Admit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.participants.map((p, i) => {
                      const photo = matchedPhotos.get(p.rowNumber);
                      return (
                      <tr key={p.rowNumber} className="border-t border-slate-100">
                        <td className="px-3 py-2 text-slate-400">{i + 1}</td>
                        <td className="px-3 py-2">
                          {photo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={photo.dataUrl}
                              alt={`Photo for ${p.form.fullName}`}
                              className="h-11 w-9 rounded border border-slate-200 object-cover"
                            />
                          ) : (
                            <span
                              className="inline-flex h-11 w-9 items-center justify-center rounded border border-dashed border-slate-200 bg-slate-50 text-slate-300"
                              title="No photo matched — placeholder will be used"
                            >
                              <ImageOff className="h-4 w-4" />
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2 font-semibold text-slate-800">
                          {p.form.fullName}
                        </td>
                        <td className="px-3 py-2 text-slate-600">{p.form.participantId}</td>
                        <td className="px-3 py-2 text-slate-600">
                          {p.form.registrationNumber}
                        </td>
                        <td className="px-3 py-2 text-slate-600">{p.totalAdmit}</td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {progress && (
            <div>
              <div className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating {progress.current} of {progress.total}…
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-gold transition-all"
                  style={{ width: `${(progress.current / progress.total) * 100}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleGeneratePdf}
              disabled={busy || validCount === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-navy shadow-sm transition hover:bg-gold-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {progress?.mode === "pdf" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Generate Bulk PDF{validCount > 0 ? ` (${validCount})` : ""}
            </button>
            <button
              type="button"
              onClick={handleGenerateZip}
              disabled={busy || validCount === 0}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {progress?.mode === "zip" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Archive className="h-4 w-4" />
              )}
              Download Individual PDFs (ZIP)
            </button>
          </div>
        </div>
      )}

      {status && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{status}</span>
        </div>
      )}

      <p className="mt-4 text-[13px] leading-relaxed text-slate-500">
        CSV columns: fullName, participantId, registrationNumber (required),
        batch, department, mobile, tshirtSize, bloodGroup, spouseAttending,
        parentsAttending, childrenAttending, personalDriver, accommodation,
        paymentStatus, totalAdmit (optional override), photo (optional photo
        file name). Yes/no columns accept yes/no, true/false or 1/0. Photos
        match by file name: Participant ID, Registration No, full name, or
        the photo column. Very large lists take a while — each pass is
        rendered one by one in your browser.
      </p>

      {/* Hidden pass used only for bulk PDF rendering. */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          left: -10000,
          top: 0,
          pointerEvents: "none",
        }}
      >
        <EntryPassTemplate
          ref={bulkRef}
          form={bulkForm ?? form}
          photoUrl={bulkPhotoUrl}
          logoUrl={logoUrl}
          qrDataUrl={bulkQr}
        />
      </div>
    </div>
  );
}
