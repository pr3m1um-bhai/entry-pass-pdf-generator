import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EntryPass Studio — Entry Pass PDF Generator",
  description:
    "Create a professional event entry pass with photo and QR code, preview it live, and download a high-quality A5 landscape PDF. 100% in your browser — no uploads, no sign-up.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
