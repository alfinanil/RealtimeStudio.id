import { Regency } from '@/types/database';

const BASE_URL = 'https://emsifa.github.io/api-wilayah-indonesia/api';

/** ID provinsi Jawa Timur pada API wilayah. */
export const JAWA_TIMUR_ID = '35';

/**
 * Custom async function + fetch (pre-built async function).
 * Mengambil data dari API eksternal dan memasukkannya ke objek ber-interface `Regency`.
 */
export async function fetchRegencies(provinceId: string): Promise<Regency[]> {
  const response = await fetch(`${BASE_URL}/regencies/${provinceId}.json`);
  if (!response.ok) {
    throw new Error('Gagal memuat daftar kota. Periksa koneksi internet Anda.');
  }
  const data: Regency[] = await response.json();
  return data;
}

/** API mengembalikan "KOTA MALANG"; data vendor menyimpan "Malang". */
export function cleanCityName(name: string): string {
  return name
    .replace(/^(KOTA|KABUPATEN)\s+/i, '')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Promise manual: memakai resolve, reject, .then(), .catch(), dan Promise.reject().
 * Hasilnya daftar nama kota yang sudah dibersihkan, tanpa duplikat, dan terurut.
 */
export function fetchCityNames(provinceId: string): Promise<string[]> {
  if (!provinceId) {
    return Promise.reject(new Error('ID provinsi tidak boleh kosong.'));
  }

  return new Promise((resolve, reject) => {
    fetchRegencies(provinceId)
      .then((regencies) => {
        const names = regencies.map((r) => cleanCityName(r.name));
        const unique = Array.from(new Set(names)).sort((a, b) => a.localeCompare(b));
        resolve(unique);
      })
      .catch((error) => reject(error));
  });
}