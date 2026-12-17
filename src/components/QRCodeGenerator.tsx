"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

/**
 * Generates a real, scannable QR code entirely in the browser and returns it
 * as a PNG data URL. The QR simply encodes the chosen text/URL — scanning it
 * shows that text. There is no online verification database behind it.
 */
/** Generates a QR PNG data URL for the given content (awaitable). */
export async function makeQrDataUrl(content: string): Promise<string> {
  const value = content.trim() || "ENTRY PASS";
  return QRCode.toDataURL(value, {
    width: 640,
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#0b1626", light: "#ffffff" },
  });
}

export function useQrDataUrl(content: string): string | null {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    makeQrDataUrl(content)
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [content]);

  return dataUrl;
}

export function QrImage({
  dataUrl,
  size,
}: {
  dataUrl: string | null;
  size: number;
}) {
  if (!dataUrl) {
    return (
      <div
        style={{
          width: size,
          height: size,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f1f5f9",
          color: "#64748b",
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        QR
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={dataUrl}
      alt="Entry pass QR code"
      width={size}
      height={size}
      style={{ width: size, height: size, display: "block" }}
    />
  );
}
