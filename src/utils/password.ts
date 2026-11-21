/**
 * Hash sederhana KHUSUS untuk mock backend (mode demo) agar kata sandi
 * demo tidak tersimpan sebagai teks biasa di perangkat.
 * BUKAN pengganti hashing sungguhan: pada mode produksi kata sandi
 * ditangani sepenuhnya oleh Supabase Auth (bcrypt di server).
 */
export function demoHash(password: string, salt: string): string {
  const input = `${salt}::${password}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ c, 0x85ebca6b) >>> 0;
  }
  return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
}
