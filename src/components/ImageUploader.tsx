"use client";

import { useRef, useState } from "react";
import { ImagePlus, RefreshCw, Trash2 } from "lucide-react";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB safety limit

interface ImageUploaderProps {
  label: string;
  helpText: string;
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  previewClassName?: string;
}

/**
 * Reads an image file in the browser (FileReader -> data URL).
 * The file is never uploaded anywhere.
 */
export default function ImageUploader({
  label,
  helpText,
  value,
  onChange,
  previewClassName = "h-24 w-24 object-cover",
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (file: File | undefined) => {
    setError(null);
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Please choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Image is too large. Please choose one under 8 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange(reader.result);
      } else {
        setError("Could not read that image. Please try another file.");
      }
    };
    reader.onerror = () =>
      setError("Could not read that image. Please try another file.");
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
      </span>
      <div className="flex items-center gap-3">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt={`${label} preview`}
            className={`rounded-lg border border-slate-200 ${previewClassName}`}
          />
        ) : (
          <div
            className={`flex items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400 ${previewClassName}`}
          >
            <ImagePlus className="h-7 w-7" />
          </div>
        )}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-3 py-2 text-sm font-semibold text-white transition hover:bg-navy-light"
          >
            {value ? (
              <RefreshCw className="h-4 w-4" />
            ) : (
              <ImagePlus className="h-4 w-4" />
            )}
            {value ? "Replace" : "Upload"}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <Trash2 className="h-4 w-4" />
              Remove
            </button>
          )}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <p className="mt-1.5 text-xs text-slate-500">{helpText}</p>
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
