import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { PASS_HEIGHT, PASS_WIDTH } from "./EntryPassTemplate";

/** A5 landscape in millimetres — matches the reference pass. */
export const PAGE_WIDTH_MM = 210;
export const PAGE_HEIGHT_MM = 148.5;

/**
 * Renders the fixed-size pass node to a high-resolution PNG data URL.
 * Scale 3 gives ~3720 x 2631 px, which is above 300 DPI at A5 size,
 * so text and the QR code stay sharp.
 */
export async function capturePassImage(
  node: HTMLElement,
  scale = 3
): Promise<string> {
  const canvas = await html2canvas(node, {
    scale,
    useCORS: true,
    backgroundColor: "#e9eef3",
    width: PASS_WIDTH,
    height: PASS_HEIGHT,
    windowWidth: PASS_WIDTH,
    windowHeight: PASS_HEIGHT,
    logging: false,
  });
  return canvas.toDataURL("image/png");
}

/** Creates an empty A5 landscape PDF ready for pass pages. */
export function newPassPdf(): jsPDF {
  return new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: [PAGE_WIDTH_MM, PAGE_HEIGHT_MM],
    compress: true,
  });
}

/** Adds one full-bleed pass image as a page (the first page already exists). */
export function addPassImagePage(
  pdf: jsPDF,
  imgData: string,
  isFirstPage: boolean
): void {
  if (!isFirstPage) {
    pdf.addPage([PAGE_WIDTH_MM, PAGE_HEIGHT_MM], "landscape");
  }
  pdf.addImage(imgData, "PNG", 0, 0, PAGE_WIDTH_MM, PAGE_HEIGHT_MM);
}

/** Builds a single-page A5 landscape PDF blob from a captured pass image. */
export function passPdfBlobFromImage(imgData: string): Blob {
  const pdf = newPassPdf();
  addPassImagePage(pdf, imgData, true);
  return pdf.output("blob");
}

/**
 * Builds a single-page, full-bleed A5 landscape PDF from the pass node.
 */
export async function generatePassPdf(node: HTMLElement): Promise<Blob> {
  const imgData = await capturePassImage(node, 3);
  return passPdfBlobFromImage(imgData);
}

/** Triggers a browser download for a blob. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function downloadPassPdf(
  node: HTMLElement,
  filename: string
): Promise<void> {
  const blob = await generatePassPdf(node);
  downloadBlob(blob, filename);
}

/** Opens the generated PDF in a new tab so it can be printed from the viewer. */
export async function openPassPdfForPrint(node: HTMLElement): Promise<void> {
  const blob = await generatePassPdf(node);
  const url = URL.createObjectURL(blob);
  const win = window.open(url, "_blank");
  if (!win) {
    // Popup blocked: fall back to downloading the same PDF.
    const link = document.createElement("a");
    link.href = url;
    link.download = "entry-pass.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
  window.setTimeout(() => URL.revokeObjectURL(url), 60000);
}
