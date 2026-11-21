/**
 * Definisi role, hak akses, dan navigasi per role (SKPL Tabel 2.2 & 6.1).
 * Semua keputusan akses/navigasi bersumber dari file ini.
 */
export type Role = 'guest' | 'customer' | 'vendor' | 'admin';

export type Permission =
  | 'chat.start'
  | 'chat.reply'
  | 'favorite.manage'
  | 'review.write'
  | 'vendor.manageOwn'
  | 'vendor.verify'
  | 'category.manage'
  | 'user.manage'
  | 'review.moderate';

export const ROLE_LABELS: Record<Role, string> = {
  guest: 'Pengunjung',
  customer: 'Customer',
  vendor: 'Vendor',
  admin: 'Admin',
};

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  guest: [],
  customer: ['chat.start', 'favorite.manage', 'review.write'],
  vendor: ['chat.reply', 'vendor.manageOwn'],
  admin: ['vendor.verify', 'category.manage', 'user.manage', 'review.moderate'],
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

/** Nama file tab di src/app/(tabs). */
export type TabName =
  | 'index'
  | 'search'
  | 'chats'
  | 'profile'
  | 'vendor-dash'
  | 'manage'
  | 'admin-dash';

/** Tab yang tampil pada navigasi bawah untuk setiap role (urutan = urutan tampil). */
export const ROLE_TABS: Record<Role, readonly TabName[]> = {
  guest: ['index', 'search', 'chats', 'profile'],
  customer: ['index', 'search', 'chats', 'profile'],
  vendor: ['vendor-dash', 'manage', 'chats', 'profile'],
  admin: ['admin-dash', 'profile'],
};

/** Beranda tiap role (tujuan setelah login / saat akses ditolak). */
export const ROLE_HOME: Record<Role, string> = {
  guest: '/(tabs)',
  customer: '/(tabs)',
  vendor: '/(tabs)/vendor-dash',
  admin: '/(tabs)/admin-dash',
};

export function canViewTab(role: Role, tab: string): boolean {
  return (ROLE_TABS[role] as readonly string[]).includes(tab);
}

/**
 * Menentukan apakah `role` boleh membuka rute berdasarkan segmen Expo Router,
 * mis. ['(tabs)', 'vendor-dash'] atau ['(admin)', 'categories'].
 */
export function canAccessSegments(role: Role, segments: readonly string[]): boolean {
  const [group, screen] = segments;
  if (!group) return true;

  switch (group) {
    case '(admin)':
      return role === 'admin';
    case '(vendor)':
      return role === 'vendor';
    case 'review':
      return role === 'customer';
    case 'chat':
      return role === 'customer' || role === 'vendor';
    case '(tabs)':
      return screen === undefined || screen === 'index' ? true : canViewTab(role, screen);
    default:
      return true;
  }
}
