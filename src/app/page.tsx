"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Download,
  Eraser,
  Layers,
  Loader2,
  Printer,
  RotateCcw,
  Sparkles,
  Ticket,
} from "lucide-react";
import type { FormErrors, FormState } from "@/lib/types";
import {
  buildQrContent,
  defaultFormState,
  demoFormState,
  passFilename,
} from "@/lib/defaults";
import { clearSavedForm, loadForm, saveForm } from "@/lib/storage";
import { makeDemoLogo, makeDemoPhoto } from "@/lib/demoImages";
import ParticipantForm from "@/components/ParticipantForm";
import BulkGenerate from "@/components/BulkGenerate";
import PDFPreview from "@/components/PDFPreview";
import EntryPassTemplate from "@/components/EntryPassTemplate";
import { useQrDataUrl } from "@/components/QRCodeGenerator";
import {
  downloadPassPdf,
  openPassPdfForPrint,
} from "@/components/PDFExporter";

const REQUIRED_FIELDS: { key: keyof FormState; label: string }[] = [
  { key: "institutionName", label: "Institution / Organization Name" },
  { key: "eventTitle", label: "Event Title" },
  { key: "fullName", label: "Full Name" },
  { key: "participantId", label: "Participant ID" },
  { key: "registrationNumber", label: "Registration Number" },
];

function validate(form: FormState): FormErrors {
  const errors: FormErrors = {};
  for (const { key, label } of REQUIRED_FIELDS) {
    const value = form[key];
    if (typeof value === "string" && !value.trim()) {
      errors[key] = `${label} is required.`;
    }
  }
  return errors;
}

export default function DashboardPage() {
  const [form, setForm] = useState<FormState>(defaultFormState);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState<"download" | "print" | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  // Restore saved text fields once, on first load.
  useEffect(() => {
    const saved = loadForm();
    if (saved) setForm(saved);
    setHydrated(true);
  }, []);

  // Persist text fields (never photos/logos) so refresh keeps the work.
  useEffect(() => {
    if (hydrated) saveForm(form);
  }, [form, hydrated]);

  const qrContent = useMemo(() => buildQrContent(form), [form]);
  const qrDataUrl = useQrDataUrl(qrContent);

  const patchForm = useCallback((patch: Partial<FormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(patch) as (keyof FormState)[]) {
        delete next[key];
      }
      return next;
    });
  }, []);

  const checkValid = useCallback((): boolean => {
    const nextErrors = validate(form);
    setErrors(nextErrors);
    const missing = REQUIRED_FIELDS.filter(({ key }) => nextErrors[key]);
    if (missing.length > 0) {
      setBanner(
        `Please fill in the required fields first: ${missing
          .map((m) => m.label)
          .join(", ")}.`
      );
      const first = document.getElementById(`field-${missing[0].key}`);
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      first?.focus({ preventScroll: true });
      return false;
    }
    setBanner(null);
    return true;
  }, [form]);

  const handleDownload = async () => {
    if (!checkValid() || !exportRef.current) return;
    setBusy("download");
    try {
      // Give the QR image a moment to be fully painted before capture.
      await new Promise((r) => setTimeout(r, 60));
      await downloadPassPdf(exportRef.current, passFilename(form));
    } catch {
      setBanner(
        "Something went wrong while creating the PDF. Please try again, or use a smaller photo."
      );
    } finally {
      setBusy(null);
    }
  };

  const handlePrint = async () => {
    if (!checkValid() || !exportRef.current) return;
    setBusy("print");
    try {
      await new Promise((r) => setTimeout(r, 60));
      await openPassPdfForPrint(exportRef.current);
    } catch {
      setBanner(
        "Something went wrong while creating the PDF. Please try again, or use a smaller photo."
      );
    } finally {
      setBusy(null);
    }
  };

  const handleSample = () => {
    setForm(demoFormState);
    setPhotoUrl(makeDemoPhoto());
    setLogoUrl(makeDemoLogo());
    setErrors({});
    setBanner(null);
  };

  const handleReset = () => {
    setForm(defaultFormState);
    setPhotoUrl(null);
    setLogoUrl(null);
    setErrors({});
    setBanner(null);
  };

  const handleClearAll = () => {
    clearSavedForm();
    setForm(defaultFormState);
    setPhotoUrl(null);
    setLogoUrl(null);
    setErrors({});
    setBanner("All data cleared. Nothing about the previous pass is kept in this browser.");
  };

  const downloadButton = (
    <button
      type="button"
      onClick={handleDownload}
      disabled={busy !== null}
      className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-navy shadow-sm transition hover:bg-gold-dark disabled:cursor-not-allowed disabled:opacity-60"
    >
      {busy === "download" ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Download className="h-4 w-4" />
      )}
      {busy === "download" ? "Creating PDF…" : "Download PDF"}
    </button>
  );

  return (
    <div className="min-h-screen">
      {/* ---------- Top navigation ---------- */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-gold">
              <Ticket className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <div className="text-lg font-extrabold text-navy">EntryPass Studio</div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                PDF Generator
              </div>
            </div>
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <a
              href="#bulk"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Layers className="h-4 w-4 text-gold-dark" />
              Bulk Generate
            </a>
            <button
              type="button"
              onClick={handleSample}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Sparkles className="h-4 w-4 text-gold-dark" />
              Sample Data
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <Eraser className="h-4 w-4" />
              Clear All Data
            </button>
            {downloadButton}
          </div>
        </div>
      </header>

      {/* ---------- Main layout ---------- */}
      <main className="mx-auto grid max-w-[1600px] grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[470px_minmax(0,1fr)]">
        {/* Left: form */}
        <div>
          <p className="mb-4 text-[15px] leading-relaxed text-slate-600">
            Fill in the details, add a photo and logo, and watch the entry pass
            update live. When it looks right, download a high-quality PDF —
            everything happens in your browser, nothing is uploaded.
          </p>
          <ParticipantForm
            form={form}
            errors={errors}
            onChange={patchForm}
            photoUrl={photoUrl}
            onPhotoChange={setPhotoUrl}
            logoUrl={logoUrl}
            onLogoChange={setLogoUrl}
          />
        </div>

        {/* Right: preview */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-navy">Live Preview</h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                A5 landscape · 210 × 148.5 mm
              </span>
              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  disabled={busy !== null}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy === "print" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Printer className="h-4 w-4" />
                  )}
                  Print
                </button>
                {downloadButton}
              </div>
            </div>

            {banner && (
              <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{banner}</span>
              </div>
            )}

            <div className="rounded-xl bg-slate-100 p-3 sm:p-4">
              <PDFPreview
                form={form}
                photoUrl={photoUrl}
                logoUrl={logoUrl}
                qrDataUrl={qrDataUrl}
              />
            </div>

            <div className="mt-4 space-y-2 text-[13px] leading-relaxed text-slate-600">
              <p>
                <span className="font-semibold text-slate-800">How it works:</span>{" "}
                the preview above is exactly what the PDF will look like. The
                PDF is generated at high resolution (above 300 DPI at A5 size)
                with your photo, logo, and a real scannable QR code embedded.
              </p>
              <p>
                <span className="font-semibold text-slate-800">About the QR code:</span>{" "}
                it stores the text or link you choose in the Branding &amp; QR
                section. Scanning it shows that text. It does not check any
                online database — this app runs fully in your browser with no
                server, so there is nothing for it to check against.
              </p>
              <p>
                <span className="font-semibold text-slate-800">Privacy:</span>{" "}
                no sign-up, no uploads, no tracking. Your details never leave
                this device. Text fields are remembered in this browser only
                until you press Clear All Data; photos are never saved.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* ---------- Bulk generation ---------- */}
      <section
        id="bulk"
        className="mx-auto max-w-[1600px] scroll-mt-24 px-4 pb-6 sm:px-6"
      >
        <BulkGenerate form={form} logoUrl={logoUrl} />
      </section>

      <footer className="mx-auto max-w-[1600px] px-4 pb-8 sm:px-6">
        <p className="text-center text-xs text-slate-400">
          EntryPass Studio · Frontend-only PDF generator · Your data stays in
          your browser
        </p>
      </footer>

      {/* Hidden full-size pass used only for PDF rendering. */}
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
          ref={exportRef}
          form={form}
          photoUrl={photoUrl}
          logoUrl={logoUrl}
          qrDataUrl={qrDataUrl}
        />
      </div>
    </div>
  );
}
