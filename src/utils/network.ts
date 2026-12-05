/**
 * Utilitas jaringan: timeout + retry.
 * Dipakai oleh klien Supabase (semua request REST/Auth/Storage) dan API wilayah.
 */

export const DEFAULT_TIMEOUT_MS = 10_000; // permintaan baca (GET)
export const WRITE_TIMEOUT_MS = 30_000; // tulis/unggah (POST, PATCH, upload foto)

/** Dilempar saat request melewati batas waktu. Dikenali lewat `name` (aman di Hermes/Babel). */
export class TimeoutError extends Error {
  constructor(
    message = "Waktu permintaan habis. Koneksi terlalu lambat, coba lagi.",
  ) {
    super(message);
    this.name = "TimeoutError";
  }
}

export function isTimeoutError(e: unknown): boolean {
  return e instanceof Error && e.name === "TimeoutError";
}

// ---------------------------------------------------------------------------
// Pemberitahuan kegagalan jaringan: dipakai useConnectivity agar banner offline
// muncul segera saat sebuah request benar-benar gagal (tanpa menunggu polling).
// ---------------------------------------------------------------------------
const failureListeners = new Set<() => void>();

export function onNetworkFailure(listener: () => void): () => void {
  failureListeners.add(listener);
  return () => {
    failureListeners.delete(listener);
  };
}

function notifyNetworkFailure() {
  failureListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // listener tidak boleh merusak alur request
    }
  });
}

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
      throw new TimeoutError();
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
 * - Retry HANYA untuk GET/HEAD agar permintaan tulis tidak terkirim dobel.
 * - Retry untuk error jaringan sesaat dan respons 5xx/429.
 * - Timeout TIDAK diulang: mengulang 3x membuat pengguna menunggu ±30 detik; pesan timeout
 *   langsung ditampilkan setelah batas waktu pertama habis.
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
      if (init.signal?.aborted) throw e; // dibatalkan oleh pemanggil, bukan kegagalan jaringan
      if (isTimeoutError(e) || attempt === retries) {
        notifyNetworkFailure();
        throw e;
      }
    }
    await sleep(backoffMs * 2 ** attempt);
  }
  throw lastError ?? new Error("Permintaan gagal.");
}
