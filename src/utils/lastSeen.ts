const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

const jam = (d: Date) =>
  `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`;

/** Teks status "terakhir dilihat" untuk header chat. */
export function formatLastSeen(iso?: string | null, now: Date = new Date()): string {
  if (!iso) return "Offline";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Offline";

  const selisihMenit = Math.floor((now.getTime() - d.getTime()) / 60_000);
  if (selisihMenit < 1) return "Terakhir dilihat baru saja";
  if (selisihMenit < 60) return `Terakhir dilihat ${selisihMenit} menit lalu`;

  const awalHariIni = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const awalHariD = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const selisihHari = Math.round((awalHariIni - awalHariD) / 86_400_000);

  if (selisihHari === 0) return `Terakhir dilihat hari ini ${jam(d)}`;
  if (selisihHari === 1) return `Terakhir dilihat kemarin ${jam(d)}`;
  return `Terakhir dilihat ${d.getDate()} ${BULAN[d.getMonth()]} ${jam(d)}`;
}
