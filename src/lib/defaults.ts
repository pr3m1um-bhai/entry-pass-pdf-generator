import type { FormState } from "./types";

export const DEFAULT_INSTRUCTIONS = [
  "Keep pass safe on mobile.",
  "Present QR code at gate.",
  "Strictly non-transferable.",
].join("\n");

export const defaultFormState: FormState = {
  institutionName: "QADIRABAD CANTONMENT SAPPER COLLEGE",
  eventTitle: "1st Reunion Festival 2026 - First Get-Together Celebration",
  eventSubtitle: "",
  eventDate: "18 DECEMBER 2026",
  eventVenue: "QCSC CAMPUS, NATORE",
  passType: "OFFICIAL ENTRY PASS",

  fullName: "",
  participantId: "",
  registrationNumber: "",
  batch: "",
  department: "",
  mobile: "",
  tshirtSize: "XL",
  bloodGroup: "O+",

  spouseAttending: false,
  parentsAttending: false,
  childrenAttending: false,
  personalDriver: false,

  totalOverride: false,
  totalOverrideValue: 1,
  accommodation: "Not Requested",
  accommodationCustom: "",
  paymentStatus: "approved",
  instructions: DEFAULT_INSTRUCTIONS,
  committeeName: "QCSC Reunion Committee",
  footerLeft:
    "QADIRABAD CANTONMENT SAPPER COLLEGE REUNION 2026  *  DAYA-RAMPUR, NATORE",
  footerRight: "SYSTEM VERIFIED PASS",

  navyColor: "#0b1626",
  goldColor: "#f5a300",
  qrMode: "info",
  qrUrl: "https://example.com/verify",
  qrText: "",
};

/** Fictional demo data so users can see a complete pass instantly. */
export const demoFormState: FormState = {
  ...defaultFormState,
  fullName: "MD DEMO PARTICIPANT",
  participantId: "QCSC-P24-0001",
  registrationNumber: "QCSC-REG24-00001",
  batch: "Batch 2024",
  department: "Science",
  mobile: "01XXXXXXXXX",
  tshirtSize: "XXL",
  bloodGroup: "O+",
  spouseAttending: false,
  parentsAttending: false,
  childrenAttending: false,
  personalDriver: false,
  accommodation: "Not Requested",
  paymentStatus: "approved",
};

/** 1 participant + spouse 1 + parents 2 + children 1 + driver 1. */
export function calculateTotalAdmit(form: FormState): number {
  if (form.totalOverride) {
    return Math.max(1, Math.floor(form.totalOverrideValue) || 1);
  }
  let total = 1;
  if (form.spouseAttending) total += 1;
  if (form.parentsAttending) total += 2;
  if (form.childrenAttending) total += 1;
  if (form.personalDriver) total += 1;
  return total;
}

export function totalAdmitText(total: number): string {
  return total <= 1
    ? "1 Person (Participant Only)"
    : `${total} Persons`;
}

export function admitLine(total: number): string {
  return total <= 1
    ? "Admit: Participant Only"
    : "Admit: Participant + Guests";
}

export function accommodationText(form: FormState): string {
  const custom = form.accommodationCustom.trim();
  return custom || form.accommodation;
}

export function buildQrContent(form: FormState): string {
  if (form.qrMode === "url") {
    return form.qrUrl.trim() || "https://example.com/verify";
  }
  if (form.qrMode === "text") {
    return form.qrText.trim() || "ENTRY PASS";
  }
  const lines = [
    `EVENT: ${form.eventTitle.trim() || form.institutionName.trim()}`,
    `NAME: ${form.fullName.trim() || "PARTICIPANT"}`,
    `PARTICIPANT ID: ${form.participantId.trim() || "-"}`,
    `REGISTRATION NO: ${form.registrationNumber.trim() || "-"}`,
  ];
  return lines.join("\n");
}

export function paymentColors(status: FormState["paymentStatus"]): {
  barBg: string;
  boxColor: string;
  barText: string;
  boxText: string;
} {
  switch (status) {
    case "approved":
      return {
        barBg: "#10b981",
        boxColor: "#059669",
        barText: "PAYMENT VERIFIED",
        boxText: "PAYMENT APPROVED",
      };
    case "verified":
      return {
        barBg: "#10b981",
        boxColor: "#059669",
        barText: "PAYMENT VERIFIED",
        boxText: "PAYMENT VERIFIED",
      };
    case "pending":
      return {
        barBg: "#f59e0b",
        boxColor: "#d97706",
        barText: "PAYMENT PENDING",
        boxText: "PAYMENT PENDING",
      };
    case "unpaid":
      return {
        barBg: "#dc2626",
        boxColor: "#dc2626",
        barText: "PAYMENT UNPAID",
        boxText: "PAYMENT UNPAID",
      };
  }
}

export function sanitizeForFilename(value: string): string {
  const cleaned = value
    .trim()
    .replace(/[^\w\- ]+/g, "")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
  return cleaned || "Participant";
}

export function passFilename(form: FormState): string {
  return `${sanitizeForFilename(form.fullName)}_${sanitizeForFilename(
    form.participantId
  )}.pdf`;
}
