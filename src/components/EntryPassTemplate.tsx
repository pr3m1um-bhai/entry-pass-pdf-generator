"use client";

import { forwardRef } from "react";
import { User } from "lucide-react";
import type { FormState } from "@/lib/types";
import {
  accommodationText,
  admitLine,
  calculateTotalAdmit,
  paymentColors,
  totalAdmitText,
} from "@/lib/defaults";
import { QrImage } from "./QRCodeGenerator";

export const PASS_WIDTH = 1240;
export const PASS_HEIGHT = 877;

interface EntryPassTemplateProps {
  form: FormState;
  photoUrl: string | null;
  logoUrl: string | null;
  qrDataUrl: string | null;
}

const FONT = "Arial, 'Helvetica Neue', Helvetica, sans-serif";
const PANEL_BORDER = "#d7dee8";
const LABEL_GRAY = "#64748b";
const INDIGO = "#4338ca";

function fitFontSize(text: string, base: number, steps: [number, number][]): number {
  const len = text.trim().length;
  for (const [maxLen, size] of steps) {
    if (len <= maxLen) return size;
  }
  return base;
}

function PanelHeader({ text, center = false }: { text: string; center?: boolean }) {
  return (
    <div
      style={{
        backgroundColor: "#eef2f6",
        borderBottom: `1.5px solid ${PANEL_BORDER}`,
        padding: "12px 18px",
        fontSize: 16,
        fontWeight: 700,
        letterSpacing: 0.6,
        color: "#475569",
        textAlign: center ? "center" : "left",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
}

function GuestRow({ label, value }: { label: string; value: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "5px 2px",
        borderBottom: "1px solid #eef2f6",
      }}
    >
      <span style={{ fontSize: 15.5, color: LABEL_GRAY }}>{label} :</span>
      <span
        style={{
          fontSize: 16,
          fontWeight: 700,
          color: value ? "#059669" : "#0f172a",
          minWidth: 120,
          textAlign: "left",
        }}
      >
        {value ? "Yes" : "No"}
      </span>
    </div>
  );
}

/**
 * The entry pass at a fixed 1240 x 877 px (A5 landscape ratio, 210 x 148.5 mm).
 * This exact node is rendered to canvas for the PDF, so all sizing is in
 * fixed pixels and must never depend on the dashboard layout.
 */
const EntryPassTemplate = forwardRef<HTMLDivElement, EntryPassTemplateProps>(
  function EntryPassTemplate({ form, photoUrl, logoUrl, qrDataUrl }, ref) {
    const navy = form.navyColor;
    const gold = form.goldColor;
    const pay = paymentColors(form.paymentStatus);
    const total = calculateTotalAdmit(form);

    const name = form.fullName.trim() || "PARTICIPANT NAME";
    const nameSize = fitFontSize(name, 19, [
      [16, 31],
      [22, 27],
      [28, 24],
      [36, 21],
    ]);
    const institution =
      form.institutionName.trim() || "INSTITUTION NAME";
    const institutionSize = fitFontSize(institution, 22, [
      [34, 35],
      [44, 30],
      [56, 26],
    ]);
    const instructionLines = form.instructions
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 5);

    const institutionInitials = institution
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w.charAt(0))
      .join("")
      .toUpperCase();

    return (
      <div
        ref={ref}
        className="pass-template"
        style={{
          width: PASS_WIDTH,
          height: PASS_HEIGHT,
          backgroundColor: "#e9eef3",
          border: `6px solid ${navy}`,
          padding: 8,
          boxSizing: "border-box",
          fontFamily: FONT,
          color: "#0f172a",
        }}
      >
        <div
          style={{
            border: `2px solid ${navy}`,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            boxSizing: "border-box",
            backgroundColor: "#e9eef3",
          }}
        >
          {/* ---------- Header ---------- */}
          <div
            style={{
              backgroundColor: navy,
              padding: "16px 24px 14px",
              display: "flex",
              alignItems: "center",
              gap: 20,
            }}
          >
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl}
                alt="Organization logo"
                style={{
                  width: 104,
                  height: 104,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: `2px solid ${gold}`,
                  flexShrink: 0,
                  backgroundColor: "#ffffff",
                }}
              />
            ) : (
              <div
                style={{
                  width: 104,
                  height: 104,
                  borderRadius: "50%",
                  border: `2px solid ${gold}`,
                  backgroundColor: "#ffffff",
                  color: navy,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 34,
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {institutionInitials || "EP"}
              </div>
            )}

            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  color: "#ffffff",
                  fontSize: institutionSize,
                  fontWeight: 700,
                  letterSpacing: 0.4,
                  lineHeight: 1.12,
                  paddingTop: 6,
                  paddingBottom: 11,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {institution}
              </div>
              <div
                style={{
                  color: "#cbd5e1",
                  fontSize: 19,
                  marginTop: 5,
                  paddingTop: 3,
                  paddingBottom: 6,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {form.eventTitle.trim() || "Event Title"}
              </div>
              {form.eventSubtitle.trim() && (
                <div
                  style={{
                    color: "#94a3b8",
                    fontSize: 15.5,
                    marginTop: 2,
                    paddingTop: 2,
                    paddingBottom: 2,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {form.eventSubtitle.trim()}
                </div>
              )}
              <div
                style={{
                  color: gold,
                  fontSize: 16.5,
                  fontWeight: 700,
                  letterSpacing: 0.4,
                  marginTop: 8,
                  paddingTop: 3,
                  paddingBottom: 3,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                DATE: {(form.eventDate.trim() || "-").toUpperCase()}
                {"  |  "}
                VENUE: {(form.eventVenue.trim() || "-").toUpperCase()}
              </div>
            </div>

            <div style={{ textAlign: "center", flexShrink: 0, width: 290 }}>
              <div
                style={{
                  backgroundColor: gold,
                  color: navy,
                  fontSize: 19,
                  fontWeight: 700,
                  letterSpacing: 0.4,
                  padding: "13px 10px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {(form.passType.trim() || "OFFICIAL ENTRY PASS").toUpperCase()}
              </div>
              <div
                style={{
                  color: "#e2e8f0",
                  fontSize: 15,
                  fontStyle: "italic",
                  marginTop: 14,
                }}
              >
                {admitLine(total)}
              </div>
            </div>
          </div>

          {/* Gold strip under header */}
          <div style={{ height: 7, backgroundColor: gold, flexShrink: 0 }} />

          {/* ---------- Body: three columns ---------- */}
          <div
            style={{
              flex: 1,
              display: "flex",
              gap: 14,
              padding: "16px 16px 14px",
              boxSizing: "border-box",
              minHeight: 0,
            }}
          >
            {/* LEFT: photo + IDs + payment */}
            <div
              style={{
                width: 272,
                flexShrink: 0,
                backgroundColor: "#ffffff",
                border: `1.5px solid ${PANEL_BORDER}`,
                padding: 16,
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoUrl}
                  alt="Participant photograph"
                  style={{
                    width: "100%",
                    height: 296,
                    objectFit: "cover",
                    border: `1.5px solid ${PANEL_BORDER}`,
                    display: "block",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: 296,
                    border: `1.5px solid ${PANEL_BORDER}`,
                    backgroundColor: "#f1f5f9",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    color: "#94a3b8",
                  }}
                >
                  <User size={84} strokeWidth={1.2} />
                  <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1.5 }}>
                    PHOTO
                  </span>
                </div>
              )}

              <div
                style={{
                  marginTop: 14,
                  backgroundColor: "#eef3f8",
                  border: "1.5px solid #dbe4ef",
                  padding: "12px 14px",
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, color: LABEL_GRAY, letterSpacing: 0.6 }}>
                  PARTICIPANT ID:
                </div>
                <div
                  style={{
                    fontSize: 21,
                    fontWeight: 700,
                    color: "#059669",
                    marginTop: 2,
                    paddingTop: 3,
                    paddingBottom: 7,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {form.participantId.trim() || "—"}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: LABEL_GRAY,
                    letterSpacing: 0.6,
                    marginTop: 10,
                  }}
                >
                  REGISTRATION NO:
                </div>
                <div
                  style={{
                    fontSize: 17.5,
                    fontWeight: 700,
                    color: navy,
                    marginTop: 2,
                    paddingTop: 3,
                    paddingBottom: 7,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {form.registrationNumber.trim() || "—"}
                </div>
              </div>

              <div
                style={{
                  marginTop: 12,
                  backgroundColor: pay.barBg,
                  color: "#ffffff",
                  fontSize: 17,
                  fontWeight: 700,
                  letterSpacing: 0.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: 50,
                  padding: "0 6px",
                }}
              >
                {pay.barText}
              </div>

              <div style={{ marginTop: 14, fontSize: 13, fontStyle: "italic", color: "#94a3b8" }}>
                * Present at welcome gate
              </div>
            </div>

            {/* CENTER: participant details */}
            <div
              style={{
                flex: 1,
                minWidth: 0,
                backgroundColor: "#ffffff",
                border: `1.5px solid ${PANEL_BORDER}`,
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <PanelHeader text="PARTICIPANT DETAILS & PARTICULARS" />
              <div style={{ padding: "16px 20px 14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: LABEL_GRAY, flexShrink: 0 }}>
                    FULL NAME :
                  </span>
                  <span
                    style={{
                      fontSize: nameSize,
                      fontWeight: 700,
                      color: navy,
                      lineHeight: 1.15,
                      paddingTop: 5,
                      paddingBottom: 5,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {name}
                  </span>
                </div>

                <div style={{ display: "flex", gap: 24, marginTop: 11 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: 15, fontWeight: 700, color: LABEL_GRAY, flexShrink: 0 }}>BATCH :</span>
                    <span
                      style={{
                        fontSize: 19,
                        fontWeight: 700,
                        color: INDIGO,
                        paddingTop: 3,
                        paddingBottom: 7,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {form.batch.trim() || "—"}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: 15, fontWeight: 700, color: LABEL_GRAY, flexShrink: 0 }}>DEPT :</span>
                    <span
                      style={{
                        fontSize: 19,
                        fontWeight: 700,
                        color: navy,
                        paddingTop: 3,
                        paddingBottom: 7,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {form.department.trim() || "—"}
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 9 }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: LABEL_GRAY, flexShrink: 0 }}>MOBILE :</span>
                  <span style={{ fontSize: 19, fontWeight: 700, color: "#0f172a" }}>
                    {form.mobile.trim() || "—"}
                  </span>
                </div>

                <div style={{ display: "flex", gap: 24, marginTop: 9 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
                    <span style={{ fontSize: 15, fontWeight: 700, color: LABEL_GRAY }}>T-SHIRT :</span>
                    <span
                      style={{
                        backgroundColor: "#eef2f6",
                        fontSize: 17,
                        fontWeight: 700,
                        color: "#0f172a",
                        display: "inline-flex",
                        alignItems: "center",
                        height: 38,
                        padding: "0 16px",
                      }}
                    >
                      {form.tshirtSize.trim() || "—"}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
                    <span style={{ fontSize: 15, fontWeight: 700, color: LABEL_GRAY }}>BLOOD :</span>
                    <span
                      style={{
                        backgroundColor: "#fef2f2",
                        fontSize: 17,
                        fontWeight: 700,
                        color: "#dc2626",
                        display: "inline-flex",
                        alignItems: "center",
                        height: 38,
                        padding: "0 16px",
                      }}
                    >
                      {form.bloodGroup.trim() || "—"}
                    </span>
                  </div>
                </div>

                <div style={{ borderTop: `1.5px solid ${PANEL_BORDER}`, marginTop: 12, paddingTop: 10 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#1e3a8a", letterSpacing: 0.3 }}>
                    ACCOMPANYING GUESTS BREAKDOWN
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <GuestRow label="Spouse Attending" value={form.spouseAttending} />
                    <GuestRow label="Parents Attending" value={form.parentsAttending} />
                    <GuestRow label="Children Attending" value={form.childrenAttending} />
                    <GuestRow label="Personal Driver" value={form.personalDriver} />
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 12,
                    backgroundColor: "#eef2ff",
                    border: "1.5px solid #c7d2fe",
                    padding: "14px 18px",
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                  }}
                >
                  <span style={{ fontSize: 16, fontWeight: 700, color: INDIGO, letterSpacing: 0.3, flexShrink: 0 }}>
                    TOTAL ADMIT PERSONS :
                  </span>
                  <span style={{ fontSize: 19, fontWeight: 700, color: "#1e1b4b" }}>
                    {totalAdmitText(total)}
                  </span>
                </div>

                <div style={{ marginTop: 10, fontSize: 14.5, fontStyle: "italic", color: LABEL_GRAY }}>
                  Accommodation: {accommodationText(form)}
                </div>
              </div>
            </div>

            {/* RIGHT: QR scanner panel */}
            <div
              style={{
                width: 272,
                flexShrink: 0,
                backgroundColor: "#ffffff",
                border: `1.5px solid ${PANEL_BORDER}`,
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <PanelHeader text="GATE ACCESS SCANNER" center />
              <div style={{ padding: "14px 16px 12px", display: "flex", flexDirection: "column", flex: 1 }}>
                <div
                  style={{
                    border: `1.5px solid ${PANEL_BORDER}`,
                    padding: 6,
                    backgroundColor: "#ffffff",
                    alignSelf: "center",
                  }}
                >
                  <QrImage dataUrl={qrDataUrl} size={214} />
                </div>
                <div
                  style={{
                    marginTop: 10,
                    fontSize: 16,
                    fontWeight: 700,
                    color: "#059669",
                    letterSpacing: 0.4,
                    textAlign: "center",
                  }}
                >
                  SCAN FOR EVENT ENTRY
                </div>

                <div
                  style={{
                    marginTop: 14,
                    border: `2.5px solid ${pay.boxColor}`,
                    color: pay.boxColor,
                    fontSize: 19,
                    fontWeight: 700,
                    letterSpacing: 0.4,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: 56,
                    padding: "0 6px",
                  }}
                >
                  {pay.boxText}
                </div>

                <div style={{ marginTop: 14 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#475569" }}>Instructions:</div>
                  {instructionLines.map((line, i) => (
                    <div key={i} style={{ fontSize: 13, color: LABEL_GRAY, marginTop: 3 }}>
                      - {line}
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    marginTop: "auto",
                    paddingTop: 12,
                    paddingBottom: 4,
                    fontSize: 13.5,
                    fontStyle: "italic",
                    color: "#94a3b8",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {form.committeeName.trim()}
                </div>
              </div>
            </div>
          </div>

          {/* ---------- Footer ---------- */}
          <div
            style={{
              backgroundColor: navy,
              padding: "10px 18px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 20,
              flexShrink: 0,
            }}
          >
            <span
              style={{
                color: "#ffffff",
                fontSize: 13.5,
                fontWeight: 700,
                letterSpacing: 0.5,
                paddingTop: 3,
                paddingBottom: 7,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {(form.footerLeft.trim() || " ").toUpperCase()}
            </span>
            <span
              style={{
                color: gold,
                fontSize: 13.5,
                fontWeight: 700,
                letterSpacing: 0.5,
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              {(form.footerRight.trim() || " ").toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    );
  }
);

export default EntryPassTemplate;
