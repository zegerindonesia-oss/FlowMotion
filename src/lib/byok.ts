export interface ByokKeys {
  geminiKey: string;
  groqKey: string;
}

const BYOK_STORAGE_KEY = "flowmotion_byok_v1";

export function loadByokKeys(): ByokKeys {
  if (typeof window === "undefined") return { geminiKey: "", groqKey: "" };
  try {
    const raw = window.localStorage.getItem(BYOK_STORAGE_KEY);
    if (!raw) return { geminiKey: "", groqKey: "" };
    const parsed = JSON.parse(raw) as Partial<ByokKeys>;
    return {
      geminiKey: String(parsed.geminiKey || "").trim(),
      groqKey: String(parsed.groqKey || "").trim(),
    };
  } catch {
    return { geminiKey: "", groqKey: "" };
  }
}

export function saveByokKeys(keys: ByokKeys): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      BYOK_STORAGE_KEY,
      JSON.stringify({
        geminiKey: keys.geminiKey.trim(),
        groqKey: keys.groqKey.trim(),
      })
    );
  } catch {
    // ignore quota error
  }
}

export function clearByokKeys(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(BYOK_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function hasActiveByok(keys?: ByokKeys): boolean {
  const k = keys ?? loadByokKeys();
  return Boolean(k.geminiKey || k.groqKey);
}

export function getByokHeaders(): Record<string, string> {
  const { geminiKey, groqKey } = loadByokKeys();
  const headers: Record<string, string> = {};
  if (geminiKey) headers["x-user-gemini-key"] = geminiKey;
  if (groqKey) headers["x-user-groq-key"] = groqKey;
  return headers;
}
