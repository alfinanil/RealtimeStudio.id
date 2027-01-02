import AsyncStorage from '@react-native-async-storage/async-storage';
import { isSupabaseConfigured, supabase } from './supabase';
import { MockBackend } from './mockBackend';
import { Session } from './session';
import {
  INITIAL_ITEMS,
  INITIAL_PHOTOS,
  INITIAL_PROFILES,
  INITIAL_REVIEWS,
  INITIAL_VENDORS,
} from '@/constants/mockData';
import type { Permission } from '@/config/roles';
import { hasPermission } from '@/config/roles';
import {
  Profile,
  VendorCategory,
  Vendor,
  VendorItem,
  VendorPhoto,
  Conversation,
  Message,
  Review,
  UserRole,
  VerificationStatus,
} from '@/types/database';

const FORBIDDEN = 'Anda tidak memiliki akses untuk melakukan tindakan ini.';

/**
 * Tampilkan 25 vendor dummy lokal (lengkap paket, portofolio & ulasan) tanpa perlu
 * memasukkannya ke Supabase. Ubah ke `false` bila nanti hanya ingin data asli dari Supabase.
 */
export const INCLUDE_LOCAL_DUMMY_VENDORS = true;

const LOCAL_FAV_KEY = '@realtime_studio_local_dummy_favs_v1';
let cachedRemoteCategories: VendorCategory[] | null = null;

// ---------------------------------------------------------------------------
// Helper untuk mode Supabase (data sungguhan). Bila Supabase belum dikonfigurasi,
// semua method di bawah otomatis memakai MockBackend.
// ---------------------------------------------------------------------------

/** Klien Supabase bila terkonfigurasi, selain itu null (mode mock). */
const remote = () => (isSupabaseConfigured && supabase ? supabase : null);

const VENDOR_SELECT = '*, categories(name)';

const slugify = (text: string) => text.toLowerCase().trim().replace(/\s+/g, '-');
const isUuid = (value?: string | null): value is string =>
  !!value && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

const isLocalDummyVendorId = (vendorId?: string | null): vendorId is string =>
  INCLUDE_LOCAL_DUMMY_VENDORS &&
  !!vendorId &&
  !isUuid(vendorId) &&
  INITIAL_VENDORS.some((v) => v.id === vendorId && v.verification_status === 'verified');

async function getRemoteCategoriesCached(): Promise<VendorCategory[]> {
  if (cachedRemoteCategories && cachedRemoteCategories.length > 0) return cachedRemoteCategories;
  const db = remote();
  if (!db) return [];
  const { data } = await db.from('categories').select('*').order('name');
  if (Array.isArray(data)) {
    cachedRemoteCategories = data.map(mapCategory);
    return cachedRemoteCategories;
  }
  return [];
}

function getLocalDummyVendors(categories?: VendorCategory[]): Vendor[] {
  const catByName = new Map(
    (categories ?? []).map((c) => [c.name.trim().toLowerCase(), c.id])
  );
  return INITIAL_VENDORS.filter((v) => v.verification_status === 'verified').map((v) => {
    const matchedCatId = v.category_name
      ? catByName.get(v.category_name.trim().toLowerCase())
      : undefined;
    return matchedCatId ? { ...v, category_id: matchedCatId } : v;
  });
}

function mergeVendors(remoteList: Vendor[], localList: Vendor[]): Vendor[] {
  const seenSlugs = new Set(remoteList.map((v) => (v.slug || '').toLowerCase()).filter(Boolean));
  const seenNames = new Set(remoteList.map((v) => v.name.trim().toLowerCase()));
  const extras = localList.filter((v) => {
    const slugKey = (v.slug || '').toLowerCase();
    const nameKey = v.name.trim().toLowerCase();
    if (slugKey && seenSlugs.has(slugKey)) return false;
    if (seenNames.has(nameKey)) return false;
    return true;
  });
  return [...remoteList, ...extras];
}

async function readLocalFavMap(): Promise<Record<string, string[]>> {
  try {
    const raw = await AsyncStorage.getItem(LOCAL_FAV_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}

async function writeLocalFavMap(map: Record<string, string[]>): Promise<void> {
  try {
    await AsyncStorage.setItem(LOCAL_FAV_KEY, JSON.stringify(map));
  } catch {
    // Abaikan kegagalan storage lokal
  }
}

/** Mengambil data hasil query atau melempar pesan yang ramah pengguna. */
function ensure<T>(
  result: { data: T | null; error: { message: string; code?: string } | null },
  message: string
): T {
  if (result.error || result.data === null) {
    console.warn(message, result.error?.message);
    throw new Error(message);
  }
  return result.data;
}

function mapCategory(row: any): VendorCategory {
  return { id: row.id, name: row.name, slug: row.slug ?? '', icon: row.icon ?? 'sparkles' };
}

/** Baris tabel vendors (+ relasi categories) menjadi objek Vendor milik aplikasi. */
function mapVendor(row: any): Vendor {
  const { categories, ...rest } = row;
  const category = Array.isArray(categories) ? categories[0] : categories;
  const reviewCount = Number(rest.review_count ?? 0);
  return {
    ...rest,
    category_id: rest.category_id ?? '',
    description: rest.description ?? '',
    specification: rest.specification ?? '',
    address: rest.address ?? '',
    city: rest.city ?? '',
    latitude: Number(rest.latitude ?? 0),
    longitude: Number(rest.longitude ?? 0),
    service_area: rest.service_area ?? '',
    contact_phone: rest.contact_phone ?? '',
    opening_hours: rest.opening_hours ?? '',
    price_min: Number(rest.price_min ?? 0),
    price_max: Number(rest.price_max ?? 0),
    cover_url: rest.cover_url ?? '',
    rejection_reason: rest.rejection_reason ?? undefined,
    is_featured: Boolean(rest.is_featured),
    view_count: Number(rest.view_count ?? 0),
    category_name: category?.name ?? 'Umum',
    // Vendor baru tanpa ulasan memiliki rating 0.
    rating_avg: reviewCount > 0 ? Number(rest.rating_avg) : 0,
    review_count: reviewCount,
  } as Vendor;
}

function mapItem(row: any): VendorItem {
  return {
    id: row.id,
    vendor_id: row.vendor_id,
    name: row.name,
    description: row.description ?? '',
    price: Number(row.price ?? 0),
    image_url: row.image_url ?? '',
  };
}

function mapPhoto(row: any): VendorPhoto {
  return {
    id: row.id,
    vendor_id: row.vendor_id,
    image_url: row.image_url,
    caption: row.caption ?? '',
    created_at: row.created_at,
  };
}

/** Nama & foto pengguna lain lewat view public_profiles (tanpa email/telepon). */
async function fetchPublicProfiles(ids: string[]): Promise<Map<string, Profile>> {
  const result = new Map<string, Profile>();
  const unique = Array.from(new Set(ids));
  const db = remote();
  if (!db || unique.length === 0) return result;

  const { data } = await db.from('public_profiles').select('id, full_name, avatar_url').in('id', unique);
  (data ?? []).forEach((p: any) =>
    result.set(p.id, {
      id: p.id,
      full_name: p.full_name,
      avatar_url: p.avatar_url ?? undefined,
      phone: '',
      role: 'customer',
      is_active: true,
      created_at: '',
    })
  );
  return result;
}

function sortVendors(list: Vendor[], sort?: 'rating' | 'popular' | 'price_low' | 'price_high'): Vendor[] {
  const sorted = [...list];
  if (sort === 'price_low') sorted.sort((a, b) => a.price_min - b.price_min);
  else if (sort === 'price_high') sorted.sort((a, b) => b.price_max - a.price_max);
  else if (sort === 'popular') sorted.sort((a, b) => (b.view_count || 0) - (a.view_count || 0));
  else sorted.sort((a, b) => (b.rating_avg || 0) - (a.rating_avg || 0));
  return sorted;
}

/** Pemeriksaan hak akses di lapisan layanan (bukan hanya di UI). */
function requirePermission(permission: Permission): void {
  const actor = Session.get();
  if (!hasPermission(actor.role, permission)) throw new Error(FORBIDDEN);
}

function requireActor(userId: string): void {
  const actor = Session.get();
  if (!actor.id || actor.id !== userId) throw new Error(FORBIDDEN);
}

/** Vendor hanya boleh mengubah usaha miliknya sendiri. */
async function requireOwnVendor(vendorId: string): Promise<void> {
  requirePermission('vendor.manageOwn');
  const own = await ApiService.getVendorByOwnerId(Session.get().id);
  if (!own || own.id !== vendorId) throw new Error(FORBIDDEN);
}

export const ApiService = {
  // --- AUTH ---
  async login(email: string, password: string): Promise<Profile> {
    if (isSupabaseConfigured && supabase) {
      // Mode produksi: tidak ada fallback ke mock. Pesan gagal bersifat umum (KF-08).
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authError || !authData.user) throw new Error('Email atau kata sandi tidak valid.');

      const { data: profile, error: profError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (profError || !profile) {
        await supabase.auth.signOut();
        throw new Error('Gagal mengambil profil akun. Coba lagi.');
      }
      if (!profile.is_active) {
        await supabase.auth.signOut();
        throw new Error('Akun Anda tidak dapat digunakan. Hubungi administrator.');
      }
      return profile as Profile;
    }
    return MockBackend.login(email, password);
  },

  async register(params: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    role: 'customer' | 'vendor';
    businessName?: string;
    categoryId?: string;
    city?: string;
  }): Promise<Profile> {
    // Role admin tidak dapat dipilih saat register (KF-07); hanya customer/vendor.
    if (params.role !== 'customer' && params.role !== 'vendor') throw new Error(FORBIDDEN);

    if (isSupabaseConfigured && supabase) {
      const cleanEmail = params.email.trim().toLowerCase();

      // Profil dibuat otomatis oleh trigger handle_new_user dari data di bawah ini.
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password: params.password,
        options: {
          data: { full_name: params.fullName, phone: params.phone, role: params.role },
        },
      });

      if (error) {
        const msg = error.message.toLowerCase();
        if (msg.includes('registered') || msg.includes('already')) {
          throw new Error('Email tidak dapat digunakan. Coba email lain atau masuk ke akun Anda.');
        }
        throw new Error('Pendaftaran gagal: ' + error.message);
      }

      // Bila "Confirm email" aktif di Supabase, sesi baru ada setelah email dikonfirmasi.
      if (!data.user || !data.session) {
        throw new Error('Akun dibuat. Periksa email untuk konfirmasi, lalu masuk.');
      }

      const { data: profile, error: profError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();
      if (profError || !profile) throw new Error('Akun dibuat, tetapi profil gagal dimuat. Coba masuk kembali.');

      // Vendor baru langsung dibuatkan profil usaha berstatus 'pending' (KF-07).
      if (params.role === 'vendor') {
        const businessName = params.businessName?.trim() || `${params.fullName} Studio`;
        const { error: vendorError } = await supabase.from('vendors').insert({
          owner_id: data.user.id,
          category_id: isUuid(params.categoryId) ? params.categoryId : null,
          name: businessName,
          slug: `${slugify(businessName)}-${Math.random().toString(36).slice(2, 6)}`,
          description: 'Penyedia layanan acara profesional dan terpercaya.',
          city: params.city || '',
          contact_phone: params.phone,
          opening_hours: '08:00 - 18:00 WIB',
        });
        if (vendorError) console.warn('Data usaha vendor gagal disimpan:', vendorError.message);
      }

      return { ...(profile as Profile), email: cleanEmail };
    }

    return MockBackend.register(params);
  },

  async requestPasswordReset(email: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.resetPasswordForEmail(email.trim());
      return;
    }
    return MockBackend.requestPasswordReset(email);
  },

  async signOut(): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
  },

  async getProfile(userId: string): Promise<Profile | null> {
    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
      return (data as Profile) ?? null;
    }
    return MockBackend.getProfile(userId);
  },

  async getDemoAccount(role: 'customer' | 'vendor' | 'admin'): Promise<Profile | null> {
    if (isSupabaseConfigured) return null; // override demo tidak berlaku di mode produksi
    return MockBackend.getDemoAccount(role);
  },

  async updateProfile(userId: string, data: Partial<Profile>): Promise<Profile> {
    requireActor(userId);
    const db = remote();
    if (db) {
      // Hanya kolom yang boleh diubah sendiri; role dan status aktif tidak termasuk.
      const payload: Record<string, unknown> = {};
      if (data.full_name !== undefined) payload.full_name = data.full_name;
      if (data.phone !== undefined) payload.phone = data.phone;
      if (data.avatar_url !== undefined) payload.avatar_url = data.avatar_url;
      if (data.expo_push_token !== undefined) payload.expo_push_token = data.expo_push_token;
      if (data.last_seen_at !== undefined) payload.last_seen_at = data.last_seen_at;

      if (Object.keys(payload).length === 0) {
        const current = await ApiService.getProfile(userId);
        if (!current) throw new Error('Profil tidak ditemukan.');
        return current;
      }
      const { data: row, error } = await db
        .from('profiles')
        .update(payload)
        .eq('id', userId)
        .select('*')
        .single();
      return ensure({ data: row, error }, 'Gagal menyimpan profil. Coba lagi.') as Profile;
    }
    return MockBackend.updateProfile(userId, data);
  },

  async getAllUsers(): Promise<Profile[]> {
    requirePermission('user.manage');
    const db = remote();
    if (db) {
      const rows = ensure(
        await db.from('profiles').select('*').order('created_at', { ascending: false }),
        'Gagal memuat daftar pengguna.'
      );
      return rows as Profile[];
    }
    return MockBackend.getAllUsers();
  },

  async toggleUserActive(userId: string, isActive: boolean): Promise<void> {
    requirePermission('user.manage');
    const db = remote();
    if (db) {
      const { error } = await db.from('profiles').update({ is_active: isActive }).eq('id', userId);
      if (error) throw new Error('Gagal memperbarui status akun.');
      return;
    }
    return MockBackend.toggleUserActive(userId, isActive);
  },

  // --- CATEGORIES ---
  async getCategories(): Promise<VendorCategory[]> {
    const db = remote();
    if (db) {
      const rows = ensure(await db.from('categories').select('*').order('name'), 'Gagal memuat kategori.');
      const mapped = rows.map(mapCategory);
      cachedRemoteCategories = mapped;
      return mapped;
    }
    return MockBackend.getCategories();
  },

  async addCategory(name: string, icon: string): Promise<VendorCategory> {
    requirePermission('category.manage');
    const db = remote();
    if (db) {
      const { data, error } = await db
        .from('categories')
        .insert({ name: name.trim(), slug: slugify(name), icon: icon || 'sparkles' })
        .select('*')
        .single();
      if (error?.code === '23505') throw new Error('Nama kategori sudah ada.');
      return mapCategory(ensure({ data, error }, 'Gagal menambah kategori.'));
    }
    return MockBackend.addCategory(name, icon);
  },

  async updateCategory(id: string, name: string, icon: string): Promise<void> {
    requirePermission('category.manage');
    const db = remote();
    if (db) {
      const { error } = await db
        .from('categories')
        .update({ name: name.trim(), slug: slugify(name), icon })
        .eq('id', id);
      if (error?.code === '23505') throw new Error('Nama kategori sudah ada.');
      if (error) throw new Error('Gagal memperbarui kategori.');
      return;
    }
    return MockBackend.updateCategory(id, name, icon);
  },

  async deleteCategory(id: string): Promise<void> {
    requirePermission('category.manage');
    const db = remote();
    if (db) {
      // Aturan KF-28: kategori yang masih dipakai vendor tidak dapat dihapus.
      const { count } = await db
        .from('vendors')
        .select('id', { count: 'exact', head: true })
        .eq('category_id', id);
      if ((count ?? 0) > 0) {
        throw new Error('Kategori ini masih digunakan oleh vendor aktif dan tidak dapat dihapus.');
      }
      const { error } = await db.from('categories').delete().eq('id', id);
      if (error) throw new Error('Gagal menghapus kategori.');
      return;
    }
    return MockBackend.deleteCategory(id);
  },

  // --- VENDORS ---
  async getFeaturedVendors(): Promise<Vendor[]> {
    const db = remote();
    if (db) {
      const rows = ensure(
        await db
          .from('vendors')
          .select(VENDOR_SELECT)
          .eq('verification_status', 'verified')
          .eq('is_featured', true),
        'Gagal memuat vendor unggulan.'
      );
      const remoteList = rows.map(mapVendor);
      if (!INCLUDE_LOCAL_DUMMY_VENDORS) return remoteList;
      const cats = await getRemoteCategoriesCached();
      const localFeatured = getLocalDummyVendors(cats).filter((v) => v.is_featured);
      return mergeVendors(remoteList, localFeatured);
    }
    return MockBackend.getFeaturedVendors();
  },

  async getVendors(params?: {
    keyword?: string;
    categoryId?: string;
    city?: string;
    sort?: 'rating' | 'popular' | 'price_low' | 'price_high';
  }): Promise<Vendor[]> {
    const db = remote();
    if (db) {
      let query = db.from('vendors').select(VENDOR_SELECT).eq('verification_status', 'verified');

      if (params?.categoryId && params.categoryId !== 'all') {
        query = query.eq('category_id', params.categoryId);
      }
      if (params?.city && params.city !== 'Semua Kota') {
        query = query.ilike('city', params.city.replace(/[%_,()]/g, ' ').trim());
      }
      const keyword = params?.keyword?.replace(/[%_,()*\\]/g, ' ').trim();
      if (keyword) {
        query = query.or(
          `name.ilike.%${keyword}%,description.ilike.%${keyword}%,specification.ilike.%${keyword}%`
        );
      }

      const rows = ensure(await query, 'Gagal memuat daftar vendor.');
      const remoteList = rows.map(mapVendor);

      if (!INCLUDE_LOCAL_DUMMY_VENDORS) {
        return sortVendors(remoteList, params?.sort);
      }

      const cats = await getRemoteCategoriesCached();
      const targetCatName =
        params?.categoryId && params.categoryId !== 'all'
          ? cats.find((c) => c.id === params.categoryId)?.name.trim().toLowerCase()
          : undefined;
      const cityFilter =
        params?.city && params.city !== 'Semua Kota'
          ? params.city.trim().toLowerCase()
          : undefined;
      const kw = params?.keyword?.trim().toLowerCase() || '';

      const localFiltered = getLocalDummyVendors(cats).filter((v) => {
        if (params?.categoryId && params.categoryId !== 'all') {
          const matchById = v.category_id === params.categoryId;
          const matchByName =
            !!targetCatName && (v.category_name || '').trim().toLowerCase() === targetCatName;
          if (!matchById && !matchByName) return false;
        }
        if (cityFilter && v.city.trim().toLowerCase() !== cityFilter) {
          return false;
        }
        if (kw) {
          const hit =
            v.name.toLowerCase().includes(kw) ||
            v.description.toLowerCase().includes(kw) ||
            v.specification.toLowerCase().includes(kw) ||
            v.city.toLowerCase().includes(kw) ||
            (v.category_name || '').toLowerCase().includes(kw);
          if (!hit) return false;
        }
        return true;
      });

      return sortVendors(mergeVendors(remoteList, localFiltered), params?.sort);
    }
    return MockBackend.getVendors(params);
  },

  async getVendorDetail(vendorId: string): Promise<Vendor | null> {
    const db = remote();
    if (db) {
      if (isLocalDummyVendorId(vendorId)) {
        const cats = await getRemoteCategoriesCached();
        return getLocalDummyVendors(cats).find((v) => v.id === vendorId) ?? null;
      }
      const { data, error } = await db.from('vendors').select(VENDOR_SELECT).eq('id', vendorId).maybeSingle();
      if (error) throw new Error('Gagal memuat detail vendor.');
      if (!data) return null;
      // Hitung kunjungan profil (KF-06); kegagalan di sini tidak boleh mengganggu tampilan.
      Promise.resolve(db.rpc('increment_vendor_view', { p_vendor_id: vendorId })).catch(() => {});
      return mapVendor(data);
    }
    // Mode mock: vendor yang belum terverifikasi hanya boleh dilihat pemilik dan admin
    // (di mode Supabase aturan yang sama dijaga oleh RLS).
    const vendor = await MockBackend.getVendorDetail(vendorId);
    if (vendor && vendor.verification_status !== 'verified') {
      const actor = Session.get();
      if (actor.role !== 'admin' && vendor.owner_id !== actor.id) return null;
    }
    return vendor;
  },

  async getVendorByOwnerId(ownerId: string): Promise<Vendor | null> {
    const db = remote();
    if (db) {
      const { data, error } = await db
        .from('vendors')
        .select(VENDOR_SELECT)
        .eq('owner_id', ownerId)
        .maybeSingle();
      if (error) throw new Error('Gagal memuat profil usaha.');
      return data ? mapVendor(data) : null;
    }
    return MockBackend.getVendorByOwnerId(ownerId);
  },

  async updateVendorProfile(vendorId: string, updates: Partial<Vendor>): Promise<Vendor> {
    await requireOwnVendor(vendorId);
    const db = remote();
    if (db) {
      // Vendor tidak boleh mengubah status verifikasi, unggulan, atau statistik sendiri.
      const allowed = [
        'category_id', 'name', 'description', 'specification', 'address', 'city', 'latitude',
        'longitude', 'service_area', 'contact_phone', 'opening_hours', 'price_min', 'price_max',
        'cover_url',
      ] as const;
      const payload: Record<string, unknown> = {};
      for (const key of allowed) {
        const value = updates[key];
        if (value !== undefined) payload[key] = isUuid(value as string) || key !== 'category_id' ? value : null;
      }
      const { data, error } = await db
        .from('vendors')
        .update(payload)
        .eq('id', vendorId)
        .select(VENDOR_SELECT)
        .single();
      return mapVendor(ensure({ data, error }, 'Gagal menyimpan profil usaha. Coba lagi.'));
    }
    return MockBackend.updateVendorProfile(vendorId, updates);
  },

  async getPendingVendors(): Promise<Vendor[]> {
    requirePermission('vendor.verify');
    const db = remote();
    if (db) {
      const rows = ensure(
        await db.from('vendors').select(VENDOR_SELECT).eq('verification_status', 'pending'),
        'Gagal memuat antrean verifikasi.'
      );
      return rows.map(mapVendor);
    }
    return MockBackend.getPendingVendors();
  },

  async verifyVendor(vendorId: string, status: VerificationStatus, rejectionReason?: string): Promise<void> {
    requirePermission('vendor.verify');
    const db = remote();
    if (db) {
      const { error } = await db
        .from('vendors')
        .update({
          verification_status: status,
          rejection_reason:
            status === 'rejected' ? rejectionReason || 'Kelayakan profil belum memenuhi standar.' : null,
        })
        .eq('id', vendorId);
      if (error) throw new Error('Gagal memperbarui status verifikasi.');
      return;
    }
    return MockBackend.verifyVendor(vendorId, status, rejectionReason);
  },

  async deleteVendor(vendorId: string): Promise<void> {
    requirePermission('vendor.verify');
    const db = remote();
    if (db) {
      const { error } = await db.from('vendors').delete().eq('id', vendorId);
      if (error) throw new Error('Gagal menghapus vendor.');
      return;
    }
    return MockBackend.deleteVendor(vendorId);
  },

  // --- ITEMS / PACKAGES ---
  async getVendorItems(vendorId: string): Promise<VendorItem[]> {
    const db = remote();
    if (db) {
      if (isLocalDummyVendorId(vendorId)) {
        return INITIAL_ITEMS.filter((i) => i.vendor_id === vendorId).sort(
          (a, b) => a.price - b.price
        );
      }
      const rows = ensure(
        await db.from('vendor_items').select('*').eq('vendor_id', vendorId).order('price'),
        'Gagal memuat paket layanan.'
      );
      return rows.map(mapItem);
    }
    return MockBackend.getVendorItems(vendorId);
  },

  async addVendorItem(item: Omit<VendorItem, 'id'>): Promise<VendorItem> {
    await requireOwnVendor(item.vendor_id);
    const db = remote();
    if (db) {
      const { data, error } = await db
        .from('vendor_items')
        .insert({
          vendor_id: item.vendor_id,
          name: item.name,
          description: item.description,
          price: item.price,
          image_url: item.image_url ?? '',
        })
        .select('*')
        .single();
      return mapItem(ensure({ data, error }, 'Gagal menambah paket layanan.'));
    }
    return MockBackend.addVendorItem(item);
  },

  async updateVendorItem(itemId: string, updates: Partial<VendorItem>): Promise<void> {
    requirePermission('vendor.manageOwn');
    const db = remote();
    if (db) {
      const { id, vendor_id, ...safe } = updates;
      const { error } = await db.from('vendor_items').update(safe).eq('id', itemId);
      if (error) throw new Error('Gagal memperbarui paket layanan.');
      return;
    }
    return MockBackend.updateVendorItem(itemId, updates);
  },

  async deleteVendorItem(itemId: string): Promise<void> {
    requirePermission('vendor.manageOwn');
    const db = remote();
    if (db) {
      const { error } = await db.from('vendor_items').delete().eq('id', itemId);
      if (error) throw new Error('Gagal menghapus paket layanan.');
      return;
    }
    return MockBackend.deleteVendorItem(itemId);
  },

  // --- PHOTOS / PORTFOLIO ---
  async getVendorPhotos(vendorId: string): Promise<VendorPhoto[]> {
    const db = remote();
    if (db) {
      if (isLocalDummyVendorId(vendorId)) {
        return INITIAL_PHOTOS.filter((p) => p.vendor_id === vendorId);
      }
      const rows = ensure(
        await db.from('vendor_photos').select('*').eq('vendor_id', vendorId).order('created_at'),
        'Gagal memuat portofolio.'
      );
      return rows.map(mapPhoto);
    }
    return MockBackend.getVendorPhotos(vendorId);
  },

  async addVendorPhoto(vendorId: string, imageUrl: string, caption: string): Promise<VendorPhoto> {
    await requireOwnVendor(vendorId);
    const db = remote();
    if (db) {
      const { data, error } = await db
        .from('vendor_photos')
        .insert({ vendor_id: vendorId, image_url: imageUrl, caption })
        .select('*')
        .single();
      return mapPhoto(ensure({ data, error }, 'Gagal menambah foto portofolio.'));
    }
    return MockBackend.addVendorPhoto(vendorId, imageUrl, caption);
  },

  async deleteVendorPhoto(photoId: string): Promise<void> {
    requirePermission('vendor.manageOwn');
    const db = remote();
    if (db) {
      const { error } = await db.from('vendor_photos').delete().eq('id', photoId);
      if (error) throw new Error('Gagal menghapus foto portofolio.');
      return;
    }
    return MockBackend.deleteVendorPhoto(photoId);
  },

  // --- FAVORITES ---
  async getFavorites(customerId: string): Promise<Vendor[]> {
    const db = remote();
    if (db) {
      const rows = ensure(
        await db
          .from('favorites')
          .select(`vendor_id, vendors(${VENDOR_SELECT})`)
          .eq('customer_id', customerId)
          .order('created_at', { ascending: false }),
        'Gagal memuat favorit.'
      );
      const remoteFavs = rows
        .map((r: any) => (Array.isArray(r.vendors) ? r.vendors[0] : r.vendors))
        .filter(Boolean)
        .map(mapVendor);
      if (!INCLUDE_LOCAL_DUMMY_VENDORS) return remoteFavs;
      const favMap = await readLocalFavMap();
      const localIds = favMap[customerId] ?? [];
      if (localIds.length === 0) return remoteFavs;
      const cats = await getRemoteCategoriesCached();
      const localFavs = getLocalDummyVendors(cats).filter((v) => localIds.includes(v.id));
      return mergeVendors(remoteFavs, localFavs);
    }
    return MockBackend.getFavorites(customerId);
  },

  async isFavorited(customerId: string, vendorId: string): Promise<boolean> {
    const db = remote();
    if (db) {
      if (isLocalDummyVendorId(vendorId)) {
        const favMap = await readLocalFavMap();
        return (favMap[customerId] ?? []).includes(vendorId);
      }
      const { count } = await db
        .from('favorites')
        .select('vendor_id', { count: 'exact', head: true })
        .eq('customer_id', customerId)
        .eq('vendor_id', vendorId);
      return (count ?? 0) > 0;
    }
    return MockBackend.isFavorited(customerId, vendorId);
  },

  async toggleFavorite(customerId: string, vendorId: string): Promise<boolean> {
    requirePermission('favorite.manage'); requireActor(customerId);
    const db = remote();
    if (db) {
      if (isLocalDummyVendorId(vendorId)) {
        const favMap = await readLocalFavMap();
        const current = new Set(favMap[customerId] ?? []);
        let nextState = false;
        if (current.has(vendorId)) {
          current.delete(vendorId);
          nextState = false;
        } else {
          current.add(vendorId);
          nextState = true;
        }
        favMap[customerId] = Array.from(current);
        await writeLocalFavMap(favMap);
        return nextState;
      }
      const already = await ApiService.isFavorited(customerId, vendorId);
      if (already) {
        const { error } = await db
          .from('favorites')
          .delete()
          .eq('customer_id', customerId)
          .eq('vendor_id', vendorId);
        if (error) throw new Error('Gagal menghapus dari favorit.');
        return false;
      }
      const { error } = await db.from('favorites').insert({ customer_id: customerId, vendor_id: vendorId });
      if (error) throw new Error('Gagal menambahkan ke favorit.');
      return true;
    }
    return MockBackend.toggleFavorite(customerId, vendorId);
  },

  // --- REVIEWS ---
  async getVendorReviews(vendorId: string): Promise<Review[]> {
    const db = remote();
    if (db) {
      if (isLocalDummyVendorId(vendorId)) {
        return INITIAL_REVIEWS.filter((r) => r.vendor_id === vendorId && !r.is_hidden)
          .map((r) => {
            const person = INITIAL_PROFILES.find((p) => p.id === r.customer_id);
            return {
              ...r,
              customer: person
                ? {
                    id: person.id,
                    full_name: person.full_name,
                    phone: '',
                    role: 'customer' as const,
                    is_active: true,
                    created_at: '',
                  }
                : undefined,
            };
          })
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      }
      const rows = ensure(
        await db
          .from('reviews')
          .select('*')
          .eq('vendor_id', vendorId)
          .eq('is_hidden', false)
          .order('created_at', { ascending: false }),
        'Gagal memuat ulasan.'
      );
      const people = await fetchPublicProfiles(rows.map((r: any) => r.customer_id));
      return rows.map((r: any) => ({ ...r, customer: people.get(r.customer_id) })) as Review[];
    }
    return MockBackend.getVendorReviews(vendorId);
  },

  async getCustomerReviewForVendor(customerId: string, vendorId: string): Promise<Review | null> {
    const db = remote();
    if (db) {
      if (isLocalDummyVendorId(vendorId)) return null;
      const { data, error } = await db
        .from('reviews')
        .select('*')
        .eq('customer_id', customerId)
        .eq('vendor_id', vendorId)
        .maybeSingle();
      if (error) throw new Error('Gagal memuat ulasan Anda.');
      return (data as Review) ?? null;
    }
    return MockBackend.getCustomerReviewForVendor(customerId, vendorId);
  },

  async submitReview(customerId: string, vendorId: string, rating: number, comment: string): Promise<Review> {
    requirePermission('review.write'); requireActor(customerId);
    const db = remote();
    if (db) {
      if (isLocalDummyVendorId(vendorId)) {
        throw new Error('Vendor contoh ini hanya untuk pratinjau katalog. Ulasan hanya bisa dikirim ke vendor asli yang terdaftar.');
      }
      // Satu ulasan per customer per vendor: kirim ulang = ubah ulasan lama.
      const { data, error } = await db
        .from('reviews')
        .upsert(
          { customer_id: customerId, vendor_id: vendorId, rating, comment, created_at: new Date().toISOString() },
          { onConflict: 'vendor_id,customer_id' }
        )
        .select('*')
        .single();
      return ensure({ data, error }, 'Gagal mengirim ulasan. Coba lagi.') as Review;
    }
    return MockBackend.submitReview(customerId, vendorId, rating, comment);
  },

  async deleteReview(reviewId: string): Promise<void> {
    requirePermission('review.write');
    const db = remote();
    if (db) {
      const { error } = await db.from('reviews').delete().eq('id', reviewId);
      if (error) throw new Error('Gagal menghapus ulasan.');
      return;
    }
    return MockBackend.deleteReview(reviewId);
  },

  async getAllReviewsForAdmin(): Promise<Review[]> {
    requirePermission('review.moderate');
    const db = remote();
    if (db) {
      const rows = ensure(
        await db.from('reviews').select('*').order('created_at', { ascending: false }),
        'Gagal memuat ulasan.'
      );
      const people = await fetchPublicProfiles(rows.map((r: any) => r.customer_id));
      return rows.map((r: any) => ({ ...r, customer: people.get(r.customer_id) })) as Review[];
    }
    return MockBackend.getAllReviewsForAdmin();
  },

  async toggleReviewHidden(reviewId: string, isHidden: boolean): Promise<void> {
    requirePermission('review.moderate');
    const db = remote();
    if (db) {
      const { error } = await db.from('reviews').update({ is_hidden: isHidden }).eq('id', reviewId);
      if (error) throw new Error('Gagal memperbarui status ulasan.');
      return;
    }
    return MockBackend.toggleReviewHidden(reviewId, isHidden);
  },

  // --- CHATS & MESSAGES ---
  async getConversations(userId: string, role: UserRole): Promise<Conversation[]> {
    const db = remote();
    if (db) {
      // Admin tidak ikut chat (sesuai kebijakan RLS).
      if (role === 'admin') return [];

      let query = db.from('conversations').select(`*, vendors(${VENDOR_SELECT})`);
      if (role === 'vendor') {
        const own = await ApiService.getVendorByOwnerId(userId);
        if (!own) return [];
        query = query.eq('vendor_id', own.id);
      } else {
        query = query.eq('customer_id', userId);
      }

      const rows = ensure(await query, 'Gagal memuat percakapan.');
      const customers = await fetchPublicProfiles(rows.map((r: any) => r.customer_id));

      // Jumlah pesan belum dibaca per percakapan (KF-17).
      const unread = new Map<string, number>();
      const ids = rows.map((r: any) => r.id);
      if (ids.length > 0) {
        const { data: unreadRows } = await db
          .from('messages')
          .select('conversation_id')
          .in('conversation_id', ids)
          .eq('is_read', false)
          .neq('sender_id', userId);
        (unreadRows ?? []).forEach((m: any) =>
          unread.set(m.conversation_id, (unread.get(m.conversation_id) ?? 0) + 1)
        );
      }

      return rows
        .map((r: any) => {
          const vendorRow = Array.isArray(r.vendors) ? r.vendors[0] : r.vendors;
          const { vendors: _ignored, ...conv } = r;
          return {
            ...conv,
            vendor: vendorRow ? mapVendor(vendorRow) : undefined,
            customer: customers.get(r.customer_id),
            last_message: r.last_message || 'Belum ada pesan',
            unread_count: unread.get(r.id) ?? 0,
          } as Conversation;
        })
        .sort((a: Conversation, b: Conversation) =>
          new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime()
        );
    }
    return MockBackend.getConversations(userId, role);
  },

  async getOrCreateConversation(customerId: string, vendorId: string): Promise<Conversation> {
    const db = remote();
    if (db) {
      if (isLocalDummyVendorId(vendorId)) {
        throw new Error('Vendor contoh ini hanya untuk pratinjau katalog. Coba chat vendor asli yang sudah terdaftar.');
      }
      const existing = await db
        .from('conversations')
        .select('*')
        .eq('customer_id', customerId)
        .eq('vendor_id', vendorId)
        .maybeSingle();
      if (existing.error) throw new Error('Gagal membuka percakapan.');

      let conv: any = existing.data;
      if (!conv) {
        const created = await db
          .from('conversations')
          .insert({ customer_id: customerId, vendor_id: vendorId })
          .select('*')
          .single();
        conv = ensure(created, 'Gagal memulai percakapan.');
      }

      const vendorRes = await db.from('vendors').select(VENDOR_SELECT).eq('id', vendorId).maybeSingle();
      const customers = await fetchPublicProfiles([customerId]);
      return {
        ...conv,
        vendor: vendorRes.data ? mapVendor(vendorRes.data) : undefined,
        customer: customers.get(customerId),
        unread_count: 0,
      } as Conversation;
    }
    return MockBackend.getOrCreateConversation(customerId, vendorId);
  },

  async getMessages(conversationId: string, currentUserId: string): Promise<Message[]> {
    const db = remote();
    if (db) {
      // Tandai pesan yang diterima sebagai sudah dibaca (KF-17).
      await db
        .from('messages')
        .update({ is_read: true })
        .eq('conversation_id', conversationId)
        .neq('sender_id', currentUserId)
        .eq('is_read', false);

      const rows = ensure(
        await db.from('messages').select('*').eq('conversation_id', conversationId).order('created_at'),
        'Gagal memuat pesan.'
      );
      return rows as Message[];
    }
    return MockBackend.getMessages(conversationId, currentUserId);
  },

  async sendMessage(conversationId: string, senderId: string, content: string): Promise<Message> {
    requireActor(senderId);
    const db = remote();
    if (db) {
      const { data, error } = await db
        .from('messages')
        .insert({ conversation_id: conversationId, sender_id: senderId, content: content.trim() })
        .select('*')
        .single();
      return ensure({ data, error }, 'Pesan gagal terkirim. Coba lagi.') as Message;
    }
    return MockBackend.sendMessage(conversationId, senderId, content);
  },

  /** Tandai semua pesan lawan bicara di percakapan ini sebagai dibaca (centang biru di sisi pengirim). */
  async markConversationRead(conversationId: string, currentUserId: string): Promise<void> {
    const db = remote();
    if (db) {
      await db
        .from('messages')
        .update({ is_read: true })
        .eq('conversation_id', conversationId)
        .neq('sender_id', currentUserId)
        .eq('is_read', false);
      return;
    }
    return MockBackend.markConversationRead(conversationId, currentUserId);
  },

  /** Kapan lawan bicara terakhir terlihat (hanya untuk peserta percakapan yang sama; dibatasi di server). */
  async getPartnerLastSeen(partnerId: string): Promise<string | null> {
    const db = remote();
    if (db) {
      const { data, error } = await db.rpc('get_partner_last_seen', { p_partner: partnerId });
      if (error) return null;
      return (data as string | null) ?? null;
    }
    const p = await MockBackend.getProfile(partnerId);
    return p?.last_seen_at ?? null;
  },

  subscribeToMessages(
    conversationId: string,
    callback: (message: Message) => void,
    onUpdate?: (message: Message) => void
  ): () => void {
    const db = remote();
    if (db) {
      // Supabase Realtime (KF-16): pesan baru pada percakapan ini diterima seketika.
      const channel = db
        .channel(`messages:${conversationId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'messages',
            filter: `conversation_id=eq.${conversationId}`,
          },
          (payload) => callback(payload.new as Message)
        )
        // Pesan berubah (misalnya is_read menjadi true) -> centang pengirim ikut berubah seketika.
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'messages',
            filter: `conversation_id=eq.${conversationId}`,
          },
          (payload) => onUpdate?.(payload.new as Message)
        )
        .subscribe();
      return () => {
        db.removeChannel(channel);
      };
    }
    return MockBackend.subscribeToMessages(conversationId, callback, onUpdate);
  },
};