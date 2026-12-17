"use client";

import type { ReactNode } from "react";
import {
  Building2,
  CalendarDays,
  Palette,
  QrCode,
  Settings2,
  User,
  Users,
} from "lucide-react";
import type { FormErrors, FormState } from "@/lib/types";
import {
  ACCOMMODATION_OPTIONS,
  BLOOD_GROUPS,
  PAYMENT_OPTIONS,
  TSHIRT_SIZES,
} from "@/lib/types";
import { calculateTotalAdmit } from "@/lib/defaults";
import ImageUploader from "./ImageUploader";

interface ParticipantFormProps {
  form: FormState;
  errors: FormErrors;
  onChange: (patch: Partial<FormState>) => void;
  photoUrl: string | null;
  onPhotoChange: (url: string | null) => void;
  logoUrl: string | null;
  onLogoChange: (url: string | null) => void;
}

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-[15px] text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-navy focus:ring-2 focus:ring-navy/15";
const inputErrorClass =
  "w-full rounded-lg border border-red-400 bg-white px-3 py-2.5 text-[15px] text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100";

function Section({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
      <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-navy">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-gold">
          {icon}
        </span>
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  required = false,
  error,
  children,
  hint,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

function YesNoToggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm font-semibold text-slate-700">{label}</span>
      <div className="flex overflow-hidden rounded-lg border border-slate-300">
        <button
          type="button"
          onClick={() => onChange(true)}
          className={`px-4 py-1.5 text-sm font-semibold transition ${
            value ? "bg-emerald-600 text-white" : "bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          Yes
        </button>
        <button
          type="button"
          onClick={() => onChange(false)}
          className={`px-4 py-1.5 text-sm font-semibold transition ${
            !value ? "bg-navy text-white" : "bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          No
        </button>
      </div>
    </div>
  );
}

export default function ParticipantForm({
  form,
  errors,
  onChange,
  photoUrl,
  onPhotoChange,
  logoUrl,
  onLogoChange,
}: ParticipantFormProps) {
  const total = calculateTotalAdmit(form);
  const set = (patch: Partial<FormState>) => onChange(patch);

  return (
    <div className="space-y-5">
      {/* ---------- Event ---------- */}
      <Section icon={<CalendarDays size={18} />} title="Event Information">
        <Field label="Institution / Organization Name" required error={errors.institutionName}>
          <input
            id="field-institutionName"
            className={errors.institutionName ? inputErrorClass : inputClass}
            value={form.institutionName}
            onChange={(e) => set({ institutionName: e.target.value })}
            placeholder="e.g. QADIRABAD CANTONMENT SAPPER COLLEGE"
          />
        </Field>
        <Field label="Event Title" required error={errors.eventTitle}>
          <input
            id="field-eventTitle"
            className={errors.eventTitle ? inputErrorClass : inputClass}
            value={form.eventTitle}
            onChange={(e) => set({ eventTitle: e.target.value })}
            placeholder="e.g. 1st Reunion Festival 2026"
          />
        </Field>
        <Field label="Event Subtitle" hint="Optional second line under the event title.">
          <input
            className={inputClass}
            value={form.eventSubtitle}
            onChange={(e) => set({ eventSubtitle: e.target.value })}
            placeholder="e.g. First Get-Together Celebration"
          />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Event Date">
            <input
              className={inputClass}
              value={form.eventDate}
              onChange={(e) => set({ eventDate: e.target.value })}
              placeholder="18 DECEMBER 2026"
            />
          </Field>
          <Field label="Event Venue">
            <input
              className={inputClass}
              value={form.eventVenue}
              onChange={(e) => set({ eventVenue: e.target.value })}
              placeholder="QCSC CAMPUS, NATORE"
            />
          </Field>
        </div>
        <Field label="Pass Type (badge text)">
          <input
            className={inputClass}
            value={form.passType}
            onChange={(e) => set({ passType: e.target.value })}
            placeholder="OFFICIAL ENTRY PASS"
          />
        </Field>
      </Section>

      {/* ---------- Participant ---------- */}
      <Section icon={<User size={18} />} title="Participant Information">
        <Field label="Full Name" required error={errors.fullName}>
          <input
            id="field-fullName"
            className={errors.fullName ? inputErrorClass : inputClass}
            value={form.fullName}
            onChange={(e) => set({ fullName: e.target.value })}
            placeholder="e.g. MD DEMO PARTICIPANT"
          />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Participant ID" required error={errors.participantId}>
            <input
              id="field-participantId"
              className={errors.participantId ? inputErrorClass : inputClass}
              value={form.participantId}
              onChange={(e) => set({ participantId: e.target.value })}
              placeholder="QCSC-P24-0001"
            />
          </Field>
          <Field label="Registration Number" required error={errors.registrationNumber}>
            <input
              id="field-registrationNumber"
              className={errors.registrationNumber ? inputErrorClass : inputClass}
              value={form.registrationNumber}
              onChange={(e) => set({ registrationNumber: e.target.value })}
              placeholder="QCSC-REG24-00001"
            />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Batch">
            <input
              className={inputClass}
              value={form.batch}
              onChange={(e) => set({ batch: e.target.value })}
              placeholder="Batch 2024"
            />
          </Field>
          <Field label="Department">
            <input
              className={inputClass}
              value={form.department}
              onChange={(e) => set({ department: e.target.value })}
              placeholder="Science"
            />
          </Field>
        </div>
        <Field label="Mobile Number">
          <input
            className={inputClass}
            value={form.mobile}
            onChange={(e) => set({ mobile: e.target.value })}
            placeholder="01XXXXXXXXX"
            inputMode="tel"
          />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="T-Shirt Size">
            <select
              className={inputClass}
              value={TSHIRT_SIZES.includes(form.tshirtSize as (typeof TSHIRT_SIZES)[number]) ? form.tshirtSize : "custom"}
              onChange={(e) => {
                if (e.target.value !== "custom") set({ tshirtSize: e.target.value });
              }}
            >
              {TSHIRT_SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
              <option value="custom">Custom…</option>
            </select>
            {!TSHIRT_SIZES.includes(form.tshirtSize as (typeof TSHIRT_SIZES)[number]) && (
              <input
                className={`${inputClass} mt-2`}
                value={form.tshirtSize}
                onChange={(e) => set({ tshirtSize: e.target.value })}
                placeholder="Type custom size"
              />
            )}
          </Field>
          <Field label="Blood Group">
            <select
              className={inputClass}
              value={form.bloodGroup}
              onChange={(e) => set({ bloodGroup: e.target.value })}
            >
              {BLOOD_GROUPS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <ImageUploader
          label="Participant Photograph"
          helpText="JPG, PNG, or WebP. Shown on the pass. Kept only in your browser — never uploaded."
          value={photoUrl}
          onChange={onPhotoChange}
          previewClassName="h-28 w-24 object-cover"
        />
      </Section>

      {/* ---------- Guests ---------- */}
      <Section icon={<Users size={18} />} title="Guest Information">
        <YesNoToggle label="Spouse Attending" value={form.spouseAttending} onChange={(v) => set({ spouseAttending: v })} />
        <YesNoToggle label="Parents Attending" value={form.parentsAttending} onChange={(v) => set({ parentsAttending: v })} />
        <YesNoToggle label="Children Attending" value={form.childrenAttending} onChange={(v) => set({ childrenAttending: v })} />
        <YesNoToggle label="Personal Driver" value={form.personalDriver} onChange={(v) => set({ personalDriver: v })} />
        <p className="text-xs text-slate-500">
          Total admit persons is calculated automatically: participant 1, spouse
          +1, parents +2, children +1, driver +1. You can override it below.
        </p>
      </Section>

      {/* ---------- Additional ---------- */}
      <Section icon={<Settings2 size={18} />} title="Additional Information">
        <Field label={`Total Admit Persons (auto: ${total})`}>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.totalOverride}
                onChange={(e) => set({ totalOverride: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 accent-[#0b1626]"
              />
              Override manually
            </label>
            <input
              type="number"
              min={1}
              max={50}
              disabled={!form.totalOverride}
              className={`${inputClass} w-28 disabled:bg-slate-100 disabled:text-slate-400`}
              value={form.totalOverrideValue}
              onChange={(e) => set({ totalOverrideValue: Number(e.target.value) })}
            />
          </div>
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Accommodation Status">
            <select
              className={inputClass}
              value={form.accommodation}
              onChange={(e) => set({ accommodation: e.target.value })}
            >
              {ACCOMMODATION_OPTIONS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Custom Accommodation Text" hint="Optional. Overrides the dropdown text.">
            <input
              className={inputClass}
              value={form.accommodationCustom}
              onChange={(e) => set({ accommodationCustom: e.target.value })}
              placeholder="e.g. Dormitory Room 12"
            />
          </Field>
        </div>
        <Field label="Payment Status">
          <select
            className={inputClass}
            value={form.paymentStatus}
            onChange={(e) => set({ paymentStatus: e.target.value as FormState["paymentStatus"] })}
          >
            {PAYMENT_OPTIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Special Instructions" hint="One instruction per line. Shown in the right panel of the pass.">
          <textarea
            className={`${inputClass} min-h-[88px] resize-y`}
            value={form.instructions}
            onChange={(e) => set({ instructions: e.target.value })}
            placeholder={"Keep pass safe on mobile.\nPresent QR code at gate."}
          />
        </Field>
        <Field label="Organization / Committee Name">
          <input
            className={inputClass}
            value={form.committeeName}
            onChange={(e) => set({ committeeName: e.target.value })}
            placeholder="QCSC Reunion Committee"
          />
        </Field>
        <Field label="Footer Text (left)">
          <input
            className={inputClass}
            value={form.footerLeft}
            onChange={(e) => set({ footerLeft: e.target.value })}
            placeholder="Event name and place"
          />
        </Field>
        <Field label="Footer Text (right)">
          <input
            className={inputClass}
            value={form.footerRight}
            onChange={(e) => set({ footerRight: e.target.value })}
            placeholder="SYSTEM VERIFIED PASS"
          />
        </Field>
      </Section>

      {/* ---------- Branding & QR ---------- */}
      <Section icon={<Palette size={18} />} title="Branding & QR Code">
        <ImageUploader
          label="Organization Logo"
          helpText="JPG, PNG, or WebP. Shown in a circle in the pass header. Kept only in your browser."
          value={logoUrl}
          onChange={onLogoChange}
          previewClassName="h-20 w-20 rounded-full object-cover"
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Navy / Main Color">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.navyColor}
                onChange={(e) => set({ navyColor: e.target.value })}
                className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
              />
              <span className="text-sm font-medium uppercase text-slate-600">{form.navyColor}</span>
            </div>
          </Field>
          <Field label="Gold / Accent Color">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={form.goldColor}
                onChange={(e) => set({ goldColor: e.target.value })}
                className="h-10 w-12 cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
              />
              <span className="text-sm font-medium uppercase text-slate-600">{form.goldColor}</span>
            </div>
          </Field>
        </div>

        <div>
          <span className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
            <QrCode size={16} /> QR Code Content
          </span>
          <div className="grid grid-cols-3 overflow-hidden rounded-lg border border-slate-300">
            {(
              [
                ["info", "Participant Info"],
                ["url", "Custom URL"],
                ["text", "Custom Text"],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => set({ qrMode: mode })}
                className={`px-2 py-2 text-sm font-semibold transition ${
                  form.qrMode === mode
                    ? "bg-navy text-white"
                    : "bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {form.qrMode === "info" && (
            <p className="mt-2 text-xs text-slate-500">
              The QR code will contain the event, participant name, participant
              ID, and registration number as plain text.
            </p>
          )}
          {form.qrMode === "url" && (
            <input
              className={`${inputClass} mt-2`}
              value={form.qrUrl}
              onChange={(e) => set({ qrUrl: e.target.value })}
              placeholder="https://your-event-site.com/verify"
              inputMode="url"
            />
          )}
          {form.qrMode === "text" && (
            <textarea
              className={`${inputClass} mt-2 min-h-[72px] resize-y`}
              value={form.qrText}
              onChange={(e) => set({ qrText: e.target.value })}
              placeholder="Type the exact text the QR code should contain"
            />
          )}
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Honest note: this QR code simply stores the text or link you
            choose. Scanning it shows that text — it does not connect to any
            online verification system, because this app has no server.
          </p>
        </div>

        <div className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
          <Building2 size={15} className="mt-0.5 shrink-0 text-slate-400" />
          <span>
            Privacy: everything runs in your browser. Photos, logos, and
            participant details are never uploaded to any server. Text fields
            are kept in this browser only so a refresh does not erase your
            work; photos are not saved after a refresh.
          </span>
        </div>
      </Section>
    </div>
  );
}
