/**
 * Generates simple demo images with the Canvas API so the "Sample Data"
 * button shows a complete-looking pass. These are fictional placeholders —
 * no real person's photo or logo is used.
 */
export function makeDemoPhoto(): string {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 592;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.fillStyle = "#dbe4ef";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Simple silhouette
  ctx.fillStyle = "#94a3b8";
  ctx.beginPath();
  ctx.arc(240, 215, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(240, 520, 175, 150, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#0b1626";
  ctx.font = "bold 44px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("DEMO", 240, 565);

  return canvas.toDataURL("image/png");
}

export function makeDemoLogo(): string {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.fillStyle = "#0b1626";
  ctx.beginPath();
  ctx.arc(160, 160, 158, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#f5a300";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(160, 160, 138, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#f5a300";
  ctx.font = "bold 84px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("QCSC", 160, 172);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 26px Arial, sans-serif";
  ctx.fillText("EST. DEMO", 160, 222);

  return canvas.toDataURL("image/png");
}
