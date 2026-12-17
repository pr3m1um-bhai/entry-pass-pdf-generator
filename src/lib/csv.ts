/**
 * Small, dependency-free CSV parser for browser use.
 * Handles: UTF-8 BOM, CRLF / LF line endings, quoted fields,
 * commas and newlines inside quotes, and escaped double quotes ("").
 */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  let i = 0;

  // Skip a UTF-8 byte-order mark if present (common from Excel exports).
  if (text.charCodeAt(0) === 0xfeff) i = 1;

  const pushField = () => {
    row.push(field);
    field = "";
  };
  const pushRow = () => {
    pushField();
    rows.push(row);
    row = [];
  };

  for (; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      if (field === "") {
        inQuotes = true;
      } else {
        field += ch;
      }
    } else if (ch === ",") {
      pushField();
    } else if (ch === "\r") {
      if (text[i + 1] === "\n") i++;
      pushRow();
    } else if (ch === "\n") {
      pushRow();
    } else {
      field += ch;
    }
  }

  // Flush a trailing field/row that has no final newline.
  if (field !== "" || row.length > 0) {
    pushRow();
  }

  return rows;
}
