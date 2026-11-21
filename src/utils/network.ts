/**
 * Utilitas jaringan: timeout + retry.
 * Dipakai oleh klien Supabase (semua request REST/Auth/Storage) dan API wilayah.
 */

export const DEFAULT_TIMEOUT_MS = 10_000; // permintaan baca (GET)
export const WRITE_TIMEOUT_MS = 30_000; // tulis/unggah (POST, PATCH, upload foto)

/** fetch yang otomatis dibatalkan (AbortController) bila melewati batas waktu. */
export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  // Hormati signal dari pemanggil (mis. supabase-js) bila ada.
  const upstream = init.signal;
  const onUpstreamAbort = () => controller.abort();
  if (upstream) {
    if (upstream.aborted) controller.abort();
    else upstream.addEventListener("abort", onUpstreamAbort);
  }

  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } catch (e) {
    if (controller.signal.aborted && !upstream?.aborted) {
      throw new Error(
        "Waktu permintaan habis. Koneksi terlalu lambat, coba lagi.",
      );
    }
    throw e;
  } finally {
    clearTimeout(timer);
    upstream?.removeEventListener("abort", onUpstreamAbort);
  }
}

const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * fetch + timeout + retry dengan exponential backoff (500 ms, 1000 ms, ...).
 * Retry HANYA untuk permintaan baca (GET/HEAD) yang gagal karena jaringan/timeout atau
 * respons 5xx/429, supaya permintaan tulis tidak terkirim dobel.
 */
export async function fetchWithRetry(
  input: RequestInfo | URL,
  init: RequestInit = {},
  options: { retries?: number; backoffMs?: number; timeoutMs?: number } = {},
): Promise<Response> {
  const method = (init.method ?? "GET").toUpperCase();
  const idempotent = method === "GET" || method === "HEAD";
  const retries = idempotent ? (options.retries ?? 2) : 0;
  const backoffMs = options.backoffMs ?? 500;
  const timeoutMs =
    options.timeoutMs ?? (idempotent ? DEFAULT_TIMEOUT_MS : WRITE_TIMEOUT_MS);

  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetchWithTimeout(input, init, timeoutMs);
      const retryableStatus = res.status >= 500 || res.status === 429;
      if (!retryableStatus || attempt === retries) return res;
    } catch (e) {
      lastError = e;
      if (init.signal?.aborted || attempt === retries) throw e;
    }
    await sleep(backoffMs * 2 ** attempt);
  }
  throw lastError ?? new Error("Permintaan gagal.");
}
