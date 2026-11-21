import { Province, Regency } from "@/types/database";
import { fetchWithTimeout } from "@/utils/network";
import AsyncStorage from "@react-native-async-storage/async-storage";

/** Dua alamat sumber yang sama; bila satu gagal/diblokir jaringan, dicoba yang kedua. */
const BASE_URLS = [
  "https://emsifa.github.io/api-wilayah-indonesia/api",
  "https://www.emsifa.com/api-wilayah-indonesia/api",
];
const CACHE_PREFIX = "wilayah:v1:";
const SOURCE_TIMEOUT_MS = 6000;

/** ID provinsi Jawa Timur pada API wilayah. */
export const JAWA_TIMUR_ID = "35";

/** Cadangan bila API tidak terjangkau dan belum ada cache: provinsi jarang berubah. */
const PROVINCES_FALLBACK: Province[] = [
  ["11", "Aceh"],
  ["12", "Sumatera Utara"],
  ["13", "Sumatera Barat"],
  ["14", "Riau"],
  ["15", "Jambi"],
  ["16", "Sumatera Selatan"],
  ["17", "Bengkulu"],
  ["18", "Lampung"],
  ["19", "Kepulauan Bangka Belitung"],
  ["21", "Kepulauan Riau"],
  ["31", "DKI Jakarta"],
  ["32", "Jawa Barat"],
  ["33", "Jawa Tengah"],
  ["34", "DI Yogyakarta"],
  ["35", "Jawa Timur"],
  ["36", "Banten"],
  ["51", "Bali"],
  ["52", "Nusa Tenggara Barat"],
  ["53", "Nusa Tenggara Timur"],
  ["61", "Kalimantan Barat"],
  ["62", "Kalimantan Tengah"],
  ["63", "Kalimantan Selatan"],
  ["64", "Kalimantan Timur"],
  ["65", "Kalimantan Utara"],
  ["71", "Sulawesi Utara"],
  ["72", "Sulawesi Tengah"],
  ["73", "Sulawesi Selatan"],
  ["74", "Sulawesi Tenggara"],
  ["75", "Gorontalo"],
  ["76", "Sulawesi Barat"],
  ["81", "Maluku"],
  ["82", "Maluku Utara"],
  ["91", "Papua"],
  ["92", "Papua Barat"],
].map(([id, name]) => ({ id, name }));

/** Cadangan kota Jawa Timur (dipakai hanya bila API gagal, belum ada cache, dan provinsi = Jatim). */
const JATIM_FALLBACK = [
  "Pacitan",
  "Ponorogo",
  "Trenggalek",
  "Tulungagung",
  "Blitar",
  "Kediri",
  "Malang",
  "Lumajang",
  "Jember",
  "Banyuwangi",
  "Bondowoso",
  "Situbondo",
  "Probolinggo",
  "Pasuruan",
  "Sidoarjo",
  "Mojokerto",
  "Jombang",
  "Nganjuk",
  "Madiun",
  "Magetan",
  "Ngawi",
  "Bojonegoro",
  "Tuban",
  "Lamongan",
  "Gresik",
  "Bangkalan",
  "Sampang",
  "Pamekasan",
  "Sumenep",
  "Surabaya",
  "Batu",
];

/**
 * Ambil JSON wilayah: cache lokal dulu (data ini hampir tidak berubah, jadi cepat & jalan offline),
 * lalu jaringan (coba dua sumber), dan hasilnya disimpan ke cache.
 */
async function getWilayahJson<T>(path: string): Promise<T> {
  const cacheKey = CACHE_PREFIX + path;
  try {
    const cached = await AsyncStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached) as T;
  } catch {
    // cache rusak: lanjut ke jaringan
  }

  let lastError: unknown;
  for (const base of BASE_URLS) {
    try {
      const response = await fetchWithTimeout(
        `${base}/${path}`,
        {},
        SOURCE_TIMEOUT_MS,
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data: T = await response.json();
      AsyncStorage.setItem(cacheKey, JSON.stringify(data)).catch(() => {});
      return data;
    } catch (e) {
      lastError = e;
    }
  }
  console.warn("[wilayah] semua sumber gagal untuk", path, lastError);
  throw new Error("Gagal memuat data wilayah. Periksa koneksi internet Anda.");
}

/** "JAWA TIMUR" -> "Jawa Timur", "DKI JAKARTA" -> "DKI Jakarta". */
export function cleanProvinceName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\bDki\b/, "DKI")
    .replace(/\bDi\b/, "DI");
}

/** Daftar provinsi seluruh Indonesia; tidak pernah gagal (jatuh ke daftar bawaan). */
export async function fetchProvinces(): Promise<Province[]> {
  try {
    const data = await getWilayahJson<Province[]>("provinces.json");
    return data.map((p) => ({ ...p, name: cleanProvinceName(p.name) }));
  } catch {
    return PROVINCES_FALLBACK;
  }
}

/**
 * Custom async function + fetch (pre-built async function).
 * Mengambil data dari API eksternal dan memasukkannya ke objek ber-interface `Regency`.
 */
export async function fetchRegencies(provinceId: string): Promise<Regency[]> {
  const data: Regency[] = await getWilayahJson<Regency[]>(
    `regencies/${provinceId}.json`,
  );
  return data;
}

/** API mengembalikan "KOTA MALANG"; data vendor menyimpan "Malang". */
export function cleanCityName(name: string): string {
  return name
    .replace(/^(KOTA|KABUPATEN)\s+(ADM\.?\s+)?/i, "")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Promise manual: memakai resolve, reject, .then(), .catch(), dan Promise.reject().
 * Hasilnya daftar nama kota yang sudah dibersihkan, tanpa duplikat, dan terurut.
 */
export function fetchCityNames(provinceId: string): Promise<string[]> {
  if (!provinceId) {
    return Promise.reject(new Error("ID provinsi tidak boleh kosong."));
  }

  return new Promise((resolve, reject) => {
    fetchRegencies(provinceId)
      .then((regencies) => {
        const names = regencies.map((r) => cleanCityName(r.name));
        const unique = Array.from(new Set(names)).sort((a, b) =>
          a.localeCompare(b),
        );
        resolve(unique);
      })
      .catch((error) => {
        // Cadangan terakhir hanya untuk Jawa Timur agar demo tetap jalan tanpa API.
        if (provinceId === JAWA_TIMUR_ID)
          resolve([...JATIM_FALLBACK].sort((a, b) => a.localeCompare(b)));
        else reject(error);
      });
  });
}

/**
 * Seluruh kota/kabupaten se-Indonesia (untuk saran pengisian kota vendor).
 * `complete` = true bila semua provinsi berhasil dimuat; bila false, jangan menolak kota yang tidak ada di daftar.
 */
export async function fetchAllCityNames(): Promise<{
  names: string[];
  complete: boolean;
}> {
  const provinces = await fetchProvinces();
  const results = await Promise.allSettled(
    provinces.map((p) => fetchRegencies(p.id)),
  );
  const names = new Set<string>();
  let complete = true;
  results.forEach((r) => {
    if (r.status === "fulfilled")
      r.value.forEach((reg) => names.add(cleanCityName(reg.name)));
    else complete = false;
  });
  if (names.size === 0) JATIM_FALLBACK.forEach((n) => names.add(n));
  return {
    names: Array.from(names).sort((a, b) => a.localeCompare(b)),
    complete,
  };
}
