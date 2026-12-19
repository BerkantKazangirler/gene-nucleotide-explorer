import i18n from "@/i18n";
import { recordApi } from "./apiLog";

const API_BASE = String(import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");

export const apiUrl = (path: string) => (path.startsWith("/") ? `${API_BASE}${path}` : path);

export async function fetchData<T = unknown>(url: string, signal?: AbortSignal): Promise<T> {
  const full = apiUrl(url);
  const started = performance.now();
  const elapsed = () => Math.round(performance.now() - started);

  let response: Response;
  try {
    response = await fetch(full, { signal });
  } catch (error) {
    if ((error as Error).name === "AbortError") throw error;
    const message = i18n.t("errors.network");
    recordApi({ url: full, ms: elapsed(), status: null, ok: false, body: { error: message } });
    throw new Error(message, { cause: error });
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const message = errorMessage(body, response.status);
    recordApi({ url: full, ms: elapsed(), status: response.status, ok: false, body: body ?? { error: message } });
    throw new Error(message);
  }

  const data = (await response.json()) as T;
  recordApi({ url: full, ms: elapsed(), status: response.status, ok: true, body: data });
  return data;
}

type ErrorBody = { error?: string; code?: string; params?: Record<string, unknown> } | null;

/** Shows the backend error in the current language: the `code` is translated, the Turkish `error` text is the fallback. */
function errorMessage(body: ErrorBody, status: number): string {
  const key = body?.code ? `errors.${body.code}` : null;
  if (key && i18n.exists(key)) return i18n.t(key as "errors.http_error", { status, ...body?.params });
  return body?.error ?? i18n.t("errors.http_error", { status });
}
