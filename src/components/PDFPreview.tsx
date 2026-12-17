"use client";

import { useEffect, useRef, useState } from "react";
import type { FormState } from "@/lib/types";
import EntryPassTemplate, {
  PASS_HEIGHT,
  PASS_WIDTH,
} from "./EntryPassTemplate";

interface PDFPreviewProps {
  form: FormState;
  photoUrl: string | null;
  logoUrl: string | null;
  qrDataUrl: string | null;
}

/**
 * Shows the fixed-size pass scaled to fit its container. The pass itself is
 * always 1240 x 877 px; only a CSS transform scales it for display, so the
 * preview matches the downloaded PDF exactly.
 */
export default function PDFPreview({
  form,
  photoUrl,
  logoUrl,
  qrDataUrl,
}: PDFPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const width = el.clientWidth;
      if (width > 0) setScale(width / PASS_WIDTH);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full">
      <div
        style={{
          width: "100%",
          height: PASS_HEIGHT * scale,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            width: PASS_WIDTH,
            height: PASS_HEIGHT,
          }}
        >
          <EntryPassTemplate
            form={form}
            photoUrl={photoUrl}
            logoUrl={logoUrl}
            qrDataUrl={qrDataUrl}
          />
        </div>
      </div>
    </div>
  );
}
