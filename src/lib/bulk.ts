import type { FormState, PaymentStatus } from "./types";
import { ACCOMMODATION_OPTIONS, BLOOD_GROUPS, TSHIRT_SIZES } from "./types";
import { buildQrContent, calculateTotalAdmit } from "./defaults";
import { parseCsv } from "./csv";

/** One validated participant ready to render as a bulk pass. */
export interface BulkParticipant {
  /** CSV row number (header is row 1, first data row is row 2). */
  rowNumber: number;
  form: FormState;
  totalAdmit: number;
  /** Optional CSV `photo` column value: the photo file name for this row. */
  photoFile?: string;
}

export interface BulkRowError {
  rowNumber: number;
  messages: string[];
}

export interface BulkParseResult {
  participants: BulkParticipant[];
  errors: BulkRowError[];
  /** Number of non-empty data rows found (valid + invalid). */
  totalRows: number;
  /** Set when the file cannot be used at all (e.g. missing columns). */
  fatalError: string | null;
}

/** Canonical CSV columns, in template order. */
export const BULK_COLUMNS = [
  "fullName",
  "participantId",
  "registrationNumber",
  "batch",
  "department",
  "mobile",
  "tshirtSize",
  "bloodGroup",
  "spouseAttending",
  "parentsAttending",
  "childrenAttending",
  "personalDriver",
  "accommodation",
  "paymentStatus",
  "totalAdmit",
  "photo",
] as const;

export type BulkColumn = (typeof BULK_COLUMNS)[number];

/** Header aliases accepted in addition to the canonical names. */
const HEADER_ALIASES: Record<string, BulkColumn> = {
  fullname: "fullName",
  name: "fullName",
  participantname: "fullName",
  participantid: "participantId",
  id: "participantId",
  registrationnumber: "registrationNumber",
  registrationno: "registrationNumber",
  regno: "registrationNumber",
  reg: "registrationNumber",
  batch: "batch",
  department: "department",
  dept: "department",
  mobile: "mobile",
  phone: "mobile",
  mobilenumber: "mobile",
  tshirtsize: "tshirtSize",
  tshirt: "tshirtSize",
  bloodgroup: "bloodGroup",
  blood: "bloodGroup",
  spouseattending: "spouseAttending",
  spouse: "spouseAttending",
  parentsattending: "parentsAttending",
  parents: "parentsAttending",
  childrenattending: "childrenAttending",
  children: "childrenAttending",
  personaldriver: "personalDriver",
  driver: "personalDriver",
  accommodation: "accommodation",
  paymentstatus: "paymentStatus",
  payment: "paymentStatus",
  totaladmit: "totalAdmit",
  totaladmitpersons: "totalAdmit",
  totalpersons: "totalAdmit",
  photo: "photo",
  photofile: "photo",
  photoimage: "photo",
  image: "photo",
  picture: "photo",
  filename: "photo",
};

const REQUIRED_COLUMNS: BulkColumn[] = [
  "fullName",
  "participantId",
  "registrationNumber",
];

/** Sample CSV with fictional participants — also offered as a UI download. */
export const SAMPLE_CSV = [
  "fullName,participantId,registrationNumber,batch,department,mobile,tshirtSize,bloodGroup,spouseAttending,parentsAttending,childrenAttending,personalDriver,accommodation,paymentStatus,totalAdmit,photo",
  "RAHIM UDDIN,QCSC-P24-1001,QCSC-REG24-10001,Batch 2024,Science,01XXXXXXXXX,XL,O+,yes,no,no,no,Not Requested,approved,,QCSC-P24-1001.jpg",
  "FATEMA AKTER,QCSC-P24-1002,QCSC-REG24-10002,Batch 2024,Arts,01XXXXXXXXX,M,A+,no,yes,yes,no,Requested,verified,,QCSC-P24-1002.jpg",
  "TANVIR HASAN,QCSC-P24-1003,QCSC-REG24-10003,Batch 2023,Commerce,01XXXXXXXXX,XXL,B-,yes,yes,no,yes,Confirmed,pending,6,QCSC-P24-1003.jpg",
  "",
].join("\n");

function normalizeHeader(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Returns true/false, or null when the value is not a recognized boolean. */
function parseBoolean(raw: string): boolean | null {
  const v = raw.trim().toLowerCase();
  if (v === "") return false;
  if (["yes", "true", "1", "y"].includes(v)) return true;
  if (["no", "false", "0", "n"].includes(v)) return false;
  return null;
}

/** Returns the mapped status, "default" when blank, or null when invalid. */
function parsePaymentStatus(raw: string): PaymentStatus | "default" | null {
  const v = raw.trim().toLowerCase();
  if (v === "") return "default";
  if (v === "approved" || v === "paid") return "approved";
  if (v === "verified") return "verified";
  if (v === "pending") return "pending";
  if (v === "unpaid" || v === "not paid" || v === "due") return "unpaid";
  return null;
}

function normalizeTshirt(raw: string): string | null {
  const v = raw.trim().toUpperCase().replace(/\s+/g, "");
  if (v === "") return "";
  if (v === "2XL") return "XXL";
  if (v === "3XL") return "XXXL";
  return (TSHIRT_SIZES as readonly string[]).includes(v) ? v : null;
}

function normalizeBloodGroup(raw: string): string | null {
  const v = raw
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "")
    .replace(/POSITIVE$/, "+")
    .replace(/NEGATIVE$/, "-")
    .replace(/POS$/, "+")
    .replace(/NEG$/, "-");
  if (v === "") return "";
  return (BLOOD_GROUPS as readonly string[]).includes(v) ? v : null;
}

/**
 * Parses and validates a participants CSV against the current form state.
 * Event, branding, logo and QR settings come from `baseForm` and are shared
 * by every bulk pass; participant-level fields come from each CSV row.
 * Invalid rows are reported and skipped — valid rows can still generate.
 */
export function parseBulkCsv(text: string, baseForm: FormState): BulkParseResult {
  const rows = parseCsv(text).filter((r) => r.some((c) => c.trim() !== ""));

  if (rows.length === 0) {
    return {
      participants: [],
      errors: [],
      totalRows: 0,
      fatalError: "The CSV file is empty.",
    };
  }

  const headerRow = rows[0];
  const columnIndex = new Map<BulkColumn, number>();
  headerRow.forEach((header, idx) => {
    const column = HEADER_ALIASES[normalizeHeader(header)];
    if (column && !columnIndex.has(column)) columnIndex.set(column, idx);
  });

  const missingColumns = REQUIRED_COLUMNS.filter((c) => !columnIndex.has(c));
  if (missingColumns.length > 0) {
    return {
      participants: [],
      errors: [],
      totalRows: 0,
      fatalError: `The CSV is missing required column(s): ${missingColumns.join(
        ", "
      )}. Download the sample CSV to see the expected format.`,
    };
  }

  const cell = (row: string[], column: BulkColumn): string => {
    const idx = columnIndex.get(column);
    return idx === undefined ? "" : (row[idx] ?? "").trim();
  };

  const participants: BulkParticipant[] = [];
  const errors: BulkRowError[] = [];
  const seenIds = new Set<string>();

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const rowNumber = r + 1; // header is row 1
    const messages: string[] = [];

    const fullName = cell(row, "fullName");
    const participantId = cell(row, "participantId");
    const registrationNumber = cell(row, "registrationNumber");
    if (!fullName) messages.push("fullName is required.");
    if (!participantId) messages.push("participantId is required.");
    if (!registrationNumber) messages.push("registrationNumber is required.");

    if (participantId) {
      const key = participantId.toLowerCase();
      if (seenIds.has(key)) {
        messages.push(`participantId "${participantId}" is duplicated.`);
      } else {
        seenIds.add(key);
      }
    }

    const tshirtSize = normalizeTshirt(cell(row, "tshirtSize"));
    if (tshirtSize === null) {
      messages.push(
        `tshirtSize "${cell(row, "tshirtSize")}" is not valid (use XS, S, M, L, XL, XXL or XXXL).`
      );
    }

    const bloodGroup = normalizeBloodGroup(cell(row, "bloodGroup"));
    if (bloodGroup === null) {
      messages.push(
        `bloodGroup "${cell(row, "bloodGroup")}" is not valid (use A+, A-, B+, B-, AB+, AB-, O+ or O-).`
      );
    }

    const payment = parsePaymentStatus(cell(row, "paymentStatus"));
    if (payment === null) {
      messages.push(
        `paymentStatus "${cell(row, "paymentStatus")}" is not valid (use approved, verified, pending or unpaid).`
      );
    }

    const booleanColumns: {
      column: BulkColumn;
      key: "spouseAttending" | "parentsAttending" | "childrenAttending" | "personalDriver";
    }[] = [
      { column: "spouseAttending", key: "spouseAttending" },
      { column: "parentsAttending", key: "parentsAttending" },
      { column: "childrenAttending", key: "childrenAttending" },
      { column: "personalDriver", key: "personalDriver" },
    ];
    const booleans: Record<string, boolean> = {};
    for (const { column, key } of booleanColumns) {
      const parsed = parseBoolean(cell(row, column));
      if (parsed === null) {
        messages.push(
          `${column} "${cell(row, column)}" is not valid (use yes/no, true/false or 1/0).`
        );
      } else {
        booleans[key] = parsed;
      }
    }

    const totalAdmitRaw = cell(row, "totalAdmit");
    let totalOverride = false;
    let totalOverrideValue = 1;
    if (totalAdmitRaw !== "") {
      const parsed = Number(totalAdmitRaw);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 50) {
        messages.push(
          `totalAdmit "${totalAdmitRaw}" must be a whole number between 1 and 50.`
        );
      } else {
        totalOverride = true;
        totalOverrideValue = parsed;
      }
    }

    if (messages.length > 0) {
      errors.push({ rowNumber, messages });
      continue;
    }

    // Accommodation: match a known option case-insensitively, otherwise keep
    // the row's text as a custom accommodation label.
    const accommodationRaw = cell(row, "accommodation");
    const matchedOption = (ACCOMMODATION_OPTIONS as readonly string[]).find(
      (o) => o.toLowerCase() === accommodationRaw.toLowerCase()
    );

    const form: FormState = {
      ...baseForm,
      fullName,
      participantId,
      registrationNumber,
      batch: cell(row, "batch"),
      department: cell(row, "department"),
      mobile: cell(row, "mobile"),
      tshirtSize: tshirtSize || baseForm.tshirtSize,
      bloodGroup: bloodGroup || baseForm.bloodGroup,
      spouseAttending: booleans.spouseAttending ?? false,
      parentsAttending: booleans.parentsAttending ?? false,
      childrenAttending: booleans.childrenAttending ?? false,
      personalDriver: booleans.personalDriver ?? false,
      totalOverride,
      totalOverrideValue,
      accommodation: matchedOption ?? baseForm.accommodation,
      accommodationCustom:
        accommodationRaw && !matchedOption ? accommodationRaw : "",
      paymentStatus:
        payment === "default" || payment === null
          ? baseForm.paymentStatus
          : payment,
    };

    const photoFile = cell(row, "photo");

    participants.push({
      rowNumber,
      form,
      totalAdmit: calculateTotalAdmit(form),
      ...(photoFile ? { photoFile } : {}),
    });
  }

  return {
    participants,
    errors,
    totalRows: rows.length - 1,
    fatalError: null,
  };
}

/**
 * QR content for one bulk participant. Info mode is always per-participant.
 * URL/Text modes support {id}, {reg} and {name} placeholders (also
 * {participantId}, {registrationNumber}, {fullName}) so each pass can carry
 * its own link/text; without placeholders every pass shares the same content.
 */
export function buildBulkQrContent(form: FormState): string {
  if (form.qrMode === "info") return buildQrContent(form);

  const replace = (template: string, encode: boolean) => {
    const value = (v: string) => (encode ? encodeURIComponent(v) : v);
    return template
      .replace(/\{participantId\}|\{id\}/gi, value(form.participantId.trim()))
      .replace(
        /\{registrationNumber\}|\{reg\}/gi,
        value(form.registrationNumber.trim())
      )
      .replace(/\{fullName\}|\{name\}/gi, value(form.fullName.trim()));
  };

  if (form.qrMode === "url") {
    const url = form.qrUrl.trim() || "https://example.com/verify";
    return replace(url, true);
  }
  const text = form.qrText.trim() || "ENTRY PASS";
  return replace(text, false);
}
