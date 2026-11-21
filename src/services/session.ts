import type { Role } from '@/config/roles';

/**
 * Aktor (pengguna yang sedang login) untuk pemeriksaan hak akses di lapisan
 * layanan. Diisi oleh AuthContext; ApiService membaca dari sini sehingga
 * pembatasan role tidak hanya bergantung pada UI yang disembunyikan.
 */
let actor: { id: string; role: Role } = { id: '', role: 'guest' };

export const Session = {
  set(id: string, role: Role) {
    actor = { id, role };
  },
  clear() {
    actor = { id: '', role: 'guest' };
  },
  get() {
    return actor;
  },
};
