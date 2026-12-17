import { defaultFormState } from "./defaults";
import type { FormState } from "./types";

const STORAGE_KEY = "entrypass-form-v1";

/**
 * Saves only text/select form fields to localStorage so a page refresh does
 * not erase work in progress. Uploaded photos and logos are NEVER stored —
 * they live only in browser memory for the current session.
 */
export function saveForm(form: FormState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
  } catch {
    // Storage may be unavailable (private mode); the app still works.
  }
}

export function loadForm(): FormState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FormState>;
    return { ...defaultFormState, ...parsed };
  } catch {
    return null;
  }
}

export function clearSavedForm(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore: nothing else to do.
  }
}
