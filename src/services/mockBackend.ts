import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Profile,
  VendorCategory,
  Vendor,
  VendorItem,
  VendorPhoto,
  Conversation,
  Message,
  Favorite,
  Review,
  UserRole,
  VerificationStatus,
} from '@/types/database';
import { demoHash } from '@/utils/password';
import {
  DEMO_PASSWORD,
  INITIAL_PROFILES,
  INITIAL_CATEGORIES,
  INITIAL_VENDORS,
  INITIAL_ITEMS,
  INITIAL_PHOTOS,
  INITIAL_CONVERSATIONS,
  INITIAL_MESSAGES,
  INITIAL_FAVORITES,
  INITIAL_REVIEWS,
} from '@/constants/mockData';

const STORAGE_KEY = '@realtime_studio_mock_db_v2';

interface MockDatabase {
  /** email (huruf kecil) -> hash kata sandi demo. */
  credentials: Record<string, string>;
  profiles: Profile[];
  categories: VendorCategory[];
  vendors: Vendor[];
  vendor_items: VendorItem[];
  vendor_photos: VendorPhoto[];
  conversations: Conversation[];
  messages: Message[];
  favorites: Favorite[];
  reviews: Review[];
}

class MockBackendEngine {
  private db: MockDatabase = {
    credentials: Object.fromEntries(
      INITIAL_PROFILES.filter((p) => p.email).map((p) => [
        p.email!.toLowerCase(),
        demoHash(DEMO_PASSWORD, p.email!.toLowerCase()),
      ])
    ),
    profiles: [...INITIAL_PROFILES],
    categories: [...INITIAL_CATEGORIES],
    vendors: [...INITIAL_VENDORS],
    vendor_items: [...INITIAL_ITEMS],
    vendor_photos: [...INITIAL_PHOTOS],
    conversations: [...INITIAL_CONVERSATIONS],
    messages: [...INITIAL_MESSAGES],
    favorites: [...INITIAL_FAVORITES],
    reviews: [...INITIAL_REVIEWS],
  };

  private listeners: Map<string, Set<(message: Message) => void>> = new Map();
  private updateListeners: Map<string, Set<(message: Message) => void>> = new Map();
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as MockDatabase;
        if (parsed && parsed.credentials && Array.isArray(parsed.profiles)) this.db = parsed;
      } else {
        await this.persist();
      }
    } catch {
      // Use defaults if storage fails
    }
    this.initialized = true;
  }

  private async persist(): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.db));
    } catch (e) {
      console.warn('Mock DB persist error:', e);
    }
  }

  // --- AUTH & PROFILES ---
  async login(email: string, password: string): Promise<Profile> {
    await this.init();
    const cleanEmail = email.trim().toLowerCase();
    const stored = this.db.credentials[cleanEmail];
    const profile = this.db.profiles.find((p) => (p.email || '').toLowerCase() === cleanEmail);

    // Pesan gagal bersifat umum (KF-08): tidak menyebut apakah email terdaftar.
    if (!stored || !profile || stored !== demoHash(password, cleanEmail)) {
      throw new Error('Email atau kata sandi tidak valid.');
    }
    if (!profile.is_active) {
      throw new Error('Akun Anda tidak dapat digunakan. Hubungi administrator.');
    }
    return profile;
  }

  async getProfile(userId: string): Promise<Profile | null> {
    await this.init();
    return this.db.profiles.find((p) => p.id === userId) ?? null;
  }

  /** Akun demo per role (hanya dipakai konfigurasi demo di kode, bukan UI). */
  async getDemoAccount(role: 'customer' | 'vendor' | 'admin'): Promise<Profile | null> {
    await this.init();
    return this.db.profiles.find((p) => p.role === role && p.is_active && !!p.email) ?? null;
  }

  /** Mock tautan atur ulang: selalu sukses agar tidak membocorkan email terdaftar. */
  async requestPasswordReset(_email: string): Promise<void> {
    await this.init();
  }

  async register(data: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
    role: 'customer' | 'vendor';
    businessName?: string;
    categoryId?: string;
    city?: string;
  }): Promise<Profile> {
    await this.init();

    const cleanEmail = data.email.trim().toLowerCase();
    if (this.db.credentials[cleanEmail]) {
      throw new Error('Email tidak dapat digunakan. Coba email lain atau masuk ke akun Anda.');
    }

    const newUserId = 'user-' + Date.now();
    this.db.credentials[cleanEmail] = demoHash(data.password, cleanEmail);
    const newProfile: Profile = {
      id: newUserId,
      full_name: data.fullName,
      email: cleanEmail,
      phone: data.phone,
      role: data.role,
      is_active: true,
      created_at: new Date().toISOString(),
    };

    this.db.profiles.push(newProfile);

    // If role is vendor, create initial pending vendor profile (KF-07)
    if (data.role === 'vendor') {
      const newVendorId = 'vendor-' + Date.now();
      const newVendor: Vendor = {
        id: newVendorId,
        owner_id: newUserId,
        category_id: data.categoryId || this.db.categories[0].id,
        name: data.businessName || `${data.fullName} Studio`,
        slug: (data.businessName || data.fullName).toLowerCase().replace(/\s+/g, '-'),
        description: 'Penyedia layanan acara profesional dan terpercaya.',
        specification: 'Peralatan standar industri, tim berdedikasi.',
        address: 'Alamat usaha belum diisi',
        city: data.city || 'Malang',
        latitude: -7.9839,
        longitude: 112.6214,
        service_area: data.city || 'Malang Raya',
        contact_phone: data.phone,
        opening_hours: '08:00 - 18:00 WIB',
        price_min: 1000000,
        price_max: 10000000,
        cover_url: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600',
        verification_status: 'pending',
        is_featured: false,
        view_count: 0,
        created_at: new Date().toISOString(),
      };
      this.db.vendors.push(newVendor);
    }

    await this.persist();
    return newProfile;
  }

  async updateProfile(userId: string, data: Partial<Profile>): Promise<Profile> {
    await this.init();
    const index = this.db.profiles.findIndex((p) => p.id === userId);
    if (index === -1) throw new Error('Pengguna tidak ditemukan.');
    
    // Prevent client modifying role or is_active directly (KF-09, KNF-08)
    const { role, is_active, ...allowedUpdates } = data;
    this.db.profiles[index] = { ...this.db.profiles[index], ...allowedUpdates };
    await this.persist();
    return this.db.profiles[index];
  }

  async getAllUsers(): Promise<Profile[]> {
    await this.init();
    return [...this.db.profiles];
  }

  async toggleUserActive(userId: string, isActive: boolean): Promise<void> {
    await this.init();
    const user = this.db.profiles.find((p) => p.id === userId);
    if (user) {
      user.is_active = isActive;
      await this.persist();
    }
  }

  // --- CATEGORIES ---
  async getCategories(): Promise<VendorCategory[]> {
    await this.init();
    return [...this.db.categories];
  }

  async addCategory(name: string, icon: string): Promise<VendorCategory> {
    await this.init();
    const newCat: VendorCategory = {
      id: 'cat-' + Date.now(),
      name,
      slug: name.toLowerCase().replace(/\s+/g, '-'),
      icon: icon || 'sparkles',
    };
    this.db.categories.push(newCat);
    await this.persist();
    return newCat;
  }

  async updateCategory(id: string, name: string, icon: string): Promise<void> {
    await this.init();
    const cat = this.db.categories.find((c) => c.id === id);
    if (cat) {
      cat.name = name;
      cat.slug = name.toLowerCase().replace(/\s+/g, '-');
      cat.icon = icon;
      await this.persist();
    }
  }

  async deleteCategory(id: string): Promise<void> {
    await this.init();
    // Rule KF-28: Kategori yang masih dipakai vendor tidak dapat dihapus
    const inUse = this.db.vendors.some((v) => v.category_id === id);
    if (inUse) {
      throw new Error('Kategori ini masih digunakan oleh vendor aktif dan tidak dapat dihapus.');
    }
    this.db.categories = this.db.categories.filter((c) => c.id !== id);
    await this.persist();
  }

  // --- VENDORS ---
  private enrichVendor(vendor: Vendor): Vendor {
    const category = this.db.categories.find((c) => c.id === vendor.category_id);
    const validReviews = this.db.reviews.filter((r) => r.vendor_id === vendor.id && !r.is_hidden);
    const rating_avg = validReviews.length
      ? Number((validReviews.reduce((sum, r) => sum + r.rating, 0) / validReviews.length).toFixed(1))
      : 0;

    return {
      ...vendor,
      category_name: category ? category.name : 'Umum',
      rating_avg,
      review_count: validReviews.length,
    };
  }

  async getFeaturedVendors(): Promise<Vendor[]> {
    await this.init();
    return this.db.vendors
      .filter((v) => v.verification_status === 'verified' && v.is_featured)
      .map((v) => this.enrichVendor(v));
  }

  async getVendors(params?: {
    keyword?: string;
    categoryId?: string;
    city?: string;
    sort?: 'rating' | 'popular' | 'price_low' | 'price_high';
  }): Promise<Vendor[]> {
    await this.init();

    let list = this.db.vendors.filter((v) => {
      // Must be verified
      if (v.verification_status !== 'verified') return false;

      // Check owner active
      const owner = this.db.profiles.find((p) => p.id === v.owner_id);
      if (owner && !owner.is_active) return false;

      // Category filter
      if (params?.categoryId && params.categoryId !== 'all' && v.category_id !== params.categoryId) {
        return false;
      }

      // City filter
      if (params?.city && params.city !== 'Semua Kota' && v.city.toLowerCase() !== params.city.toLowerCase()) {
        return false;
      }

      // Keyword filter
      if (params?.keyword && params.keyword.trim() !== '') {
        const q = params.keyword.toLowerCase().trim();
        const matchName = v.name.toLowerCase().includes(q);
        const matchDesc = v.description.toLowerCase().includes(q);
        const matchSpec = v.specification.toLowerCase().includes(q);
        if (!matchName && !matchDesc && !matchSpec) return false;
      }

      return true;
    }).map((v) => this.enrichVendor(v));

    if (params?.sort === 'price_low') {
      list.sort((a, b) => a.price_min - b.price_min);
    } else if (params?.sort === 'price_high') {
      list.sort((a, b) => b.price_max - a.price_max);
    } else if (params?.sort === 'popular') {
      list.sort((a, b) => (b.view_count || 0) - (a.view_count || 0));
    } else {
      // Default: sort by rating / featured
      list.sort((a, b) => (b.rating_avg || 0) - (a.rating_avg || 0));
    }

    return list;
  }

  async getVendorDetail(vendorId: string): Promise<Vendor | null> {
    await this.init();
    const vendor = this.db.vendors.find((v) => v.id === vendorId);
    if (!vendor) return null;

    // Increment view count (KF-06)
    vendor.view_count = (vendor.view_count || 0) + 1;
    this.persist();

    return this.enrichVendor(vendor);
  }

  async getVendorByOwnerId(ownerId: string): Promise<Vendor | null> {
    await this.init();
    const vendor = this.db.vendors.find((v) => v.owner_id === ownerId);
    return vendor ? this.enrichVendor(vendor) : null;
  }

  async updateVendorProfile(vendorId: string, updates: Partial<Vendor>): Promise<Vendor> {
    await this.init();
    const index = this.db.vendors.findIndex((v) => v.id === vendorId);
    if (index === -1) throw new Error('Vendor tidak ditemukan');

    // Vendors cannot self-approve or self-feature
    const { verification_status, is_featured, view_count, ...safeData } = updates;
    this.db.vendors[index] = { ...this.db.vendors[index], ...safeData };
    await this.persist();
    return this.enrichVendor(this.db.vendors[index]);
  }

  async getPendingVendors(): Promise<Vendor[]> {
    await this.init();
    return this.db.vendors
      .filter((v) => v.verification_status === 'pending')
      .map((v) => this.enrichVendor(v));
  }

  async verifyVendor(vendorId: string, status: VerificationStatus, rejectionReason?: string): Promise<void> {
    await this.init();
    const vendor = this.db.vendors.find((v) => v.id === vendorId);
    if (vendor) {
      vendor.verification_status = status;
      if (status === 'rejected') {
        vendor.rejection_reason = rejectionReason || 'Kelayakan profil belum memenuhi standar.';
      } else {
        vendor.rejection_reason = undefined;
      }
      await this.persist();
    }
  }

  async deleteVendor(vendorId: string): Promise<void> {
    await this.init();
    this.db.vendors = this.db.vendors.filter((v) => v.id !== vendorId);
    this.db.vendor_items = this.db.vendor_items.filter((i) => i.vendor_id !== vendorId);
    this.db.vendor_photos = this.db.vendor_photos.filter((p) => p.vendor_id !== vendorId);
    await this.persist();
  }

  // --- VENDOR ITEMS (PACKAGES) ---
  async getVendorItems(vendorId: string): Promise<VendorItem[]> {
    await this.init();
    return this.db.vendor_items.filter((i) => i.vendor_id === vendorId);
  }

  async addVendorItem(item: Omit<VendorItem, 'id'>): Promise<VendorItem> {
    await this.init();
    const newItem: VendorItem = {
      ...item,
      id: 'item-' + Date.now(),
    };
    this.db.vendor_items.push(newItem);
    await this.persist();
    return newItem;
  }

  async updateVendorItem(itemId: string, updates: Partial<VendorItem>): Promise<void> {
    await this.init();
    const index = this.db.vendor_items.findIndex((i) => i.id === itemId);
    if (index !== -1) {
      this.db.vendor_items[index] = { ...this.db.vendor_items[index], ...updates };
      await this.persist();
    }
  }

  async deleteVendorItem(itemId: string): Promise<void> {
    await this.init();
    this.db.vendor_items = this.db.vendor_items.filter((i) => i.id !== itemId);
    await this.persist();
  }

  // --- VENDOR PHOTOS (PORTFOLIO) ---
  async getVendorPhotos(vendorId: string): Promise<VendorPhoto[]> {
    await this.init();
    return this.db.vendor_photos.filter((p) => p.vendor_id === vendorId);
  }

  async addVendorPhoto(vendorId: string, imageUrl: string, caption: string): Promise<VendorPhoto> {
    await this.init();
    const newPhoto: VendorPhoto = {
      id: 'photo-' + Date.now(),
      vendor_id: vendorId,
      image_url: imageUrl,
      caption,
      created_at: new Date().toISOString(),
    };
    this.db.vendor_photos.push(newPhoto);
    await this.persist();
    return newPhoto;
  }

  async deleteVendorPhoto(photoId: string): Promise<void> {
    await this.init();
    this.db.vendor_photos = this.db.vendor_photos.filter((p) => p.id !== photoId);
    await this.persist();
  }

  // --- FAVORITES ---
  async getFavorites(customerId: string): Promise<Vendor[]> {
    await this.init();
    const favVendorIds = this.db.favorites
      .filter((f) => f.customer_id === customerId)
      .map((f) => f.vendor_id);
    return this.db.vendors
      .filter((v) => favVendorIds.includes(v.id))
      .map((v) => this.enrichVendor(v));
  }

  async isFavorited(customerId: string, vendorId: string): Promise<boolean> {
    await this.init();
    return this.db.favorites.some((f) => f.customer_id === customerId && f.vendor_id === vendorId);
  }

  async toggleFavorite(customerId: string, vendorId: string): Promise<boolean> {
    await this.init();
    const index = this.db.favorites.findIndex(
      (f) => f.customer_id === customerId && f.vendor_id === vendorId
    );
    if (index >= 0) {
      this.db.favorites.splice(index, 1);
      await this.persist();
      return false;
    } else {
      this.db.favorites.push({
        id: 'fav-' + Date.now(),
        customer_id: customerId,
        vendor_id: vendorId,
        created_at: new Date().toISOString(),
      });
      await this.persist();
      return true;
    }
  }

  // --- REVIEWS ---
  async getVendorReviews(vendorId: string): Promise<Review[]> {
    await this.init();
    return this.db.reviews
      .filter((r) => r.vendor_id === vendorId && !r.is_hidden)
      .map((r) => ({
        ...r,
        customer: this.db.profiles.find((p) => p.id === r.customer_id),
      }));
  }

  async getCustomerReviewForVendor(customerId: string, vendorId: string): Promise<Review | null> {
    await this.init();
    const review = this.db.reviews.find(
      (r) => r.customer_id === customerId && r.vendor_id === vendorId
    );
    return review || null;
  }

  async submitReview(customerId: string, vendorId: string, rating: number, comment: string): Promise<Review> {
    await this.init();
    const existingIndex = this.db.reviews.findIndex(
      (r) => r.customer_id === customerId && r.vendor_id === vendorId
    );

    if (existingIndex >= 0) {
      this.db.reviews[existingIndex] = {
        ...this.db.reviews[existingIndex],
        rating,
        comment,
        created_at: new Date().toISOString(),
      };
      await this.persist();
      return this.db.reviews[existingIndex];
    } else {
      const newReview: Review = {
        id: 'rev-' + Date.now(),
        customer_id: customerId,
        vendor_id: vendorId,
        rating,
        comment,
        is_hidden: false,
        created_at: new Date().toISOString(),
      };
      this.db.reviews.push(newReview);
      await this.persist();
      return newReview;
    }
  }

  async deleteReview(reviewId: string): Promise<void> {
    await this.init();
    this.db.reviews = this.db.reviews.filter((r) => r.id !== reviewId);
    await this.persist();
  }

  async getAllReviewsForAdmin(): Promise<Review[]> {
    await this.init();
    return this.db.reviews.map((r) => ({
      ...r,
      customer: this.db.profiles.find((p) => p.id === r.customer_id),
    }));
  }

  async toggleReviewHidden(reviewId: string, isHidden: boolean): Promise<void> {
    await this.init();
    const review = this.db.reviews.find((r) => r.id === reviewId);
    if (review) {
      review.is_hidden = isHidden;
      await this.persist();
    }
  }

  // --- CONVERSATIONS & MESSAGES (REALTIME) ---
  async getConversations(userId: string, role: UserRole): Promise<Conversation[]> {
    await this.init();
    let convList: Conversation[] = [];

    if (role === 'customer') {
      convList = this.db.conversations.filter((c) => c.customer_id === userId);
    } else if (role === 'vendor') {
      // Find vendors owned by this user
      const ownedVendor = this.db.vendors.find((v) => v.owner_id === userId);
      if (ownedVendor) {
        convList = this.db.conversations.filter((c) => c.vendor_id === ownedVendor.id);
      }
    } else {
      convList = [...this.db.conversations];
    }

    return convList.map((c) => {
      const vendor = this.db.vendors.find((v) => v.id === c.vendor_id);
      const customer = this.db.profiles.find((p) => p.id === c.customer_id);
      const messages = this.db.messages.filter((m) => m.conversation_id === c.id);
      const lastMsg = messages.length ? messages[messages.length - 1] : undefined;
      const unreadCount = messages.filter((m) => !m.is_read && m.sender_id !== userId).length;

      return {
        ...c,
        vendor: vendor ? this.enrichVendor(vendor) : undefined,
        customer,
        last_message: lastMsg ? lastMsg.content : c.last_message || 'Belum ada pesan',
        last_message_at: lastMsg ? lastMsg.created_at : c.last_message_at,
        unread_count: unreadCount,
      };
    }).sort((a, b) => new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime());
  }

  async getOrCreateConversation(customerId: string, vendorId: string): Promise<Conversation> {
    await this.init();
    let conv = this.db.conversations.find(
      (c) => c.customer_id === customerId && c.vendor_id === vendorId
    );

    if (!conv) {
      conv = {
        id: 'conv-' + Date.now(),
        customer_id: customerId,
        vendor_id: vendorId,
        last_message_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        last_message: '',
        unread_count: 0,
      };
      this.db.conversations.push(conv);
      await this.persist();
    }

    const vendor = this.db.vendors.find((v) => v.id === conv!.vendor_id);
    const customer = this.db.profiles.find((p) => p.id === conv!.customer_id);

    return {
      ...conv,
      vendor: vendor ? this.enrichVendor(vendor) : undefined,
      customer,
    };
  }

  async getMessages(conversationId: string, currentUserId: string): Promise<Message[]> {
    await this.init();
    // Mark as read for messages received by current user (KF-17)
    this.db.messages.forEach((m) => {
      if (m.conversation_id === conversationId && m.sender_id !== currentUserId) {
        m.is_read = true;
      }
    });
    this.persist();

    return this.db.messages
      .filter((m) => m.conversation_id === conversationId)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }

  async sendMessage(conversationId: string, senderId: string, content: string): Promise<Message> {
    await this.init();
    const newMsg: Message = {
      id: 'msg-' + Date.now(),
      conversation_id: conversationId,
      sender_id: senderId,
      content: content.trim(),
      is_read: false,
      created_at: new Date().toISOString(),
    };

    this.db.messages.push(newMsg);

    const conv = this.db.conversations.find((c) => c.id === conversationId);
    if (conv) {
      conv.last_message_at = newMsg.created_at;
      conv.last_message = newMsg.content;
    }

    await this.persist();

    // Broadcast to real-time subscribers (KF-16)
    const channelListeners = this.listeners.get(conversationId);
    if (channelListeners) {
      channelListeners.forEach((fn) => fn(newMsg));
    }

    return newMsg;
  }

  async markConversationRead(conversationId: string, currentUserId: string): Promise<void> {
    await this.init();
    const changed: Message[] = [];
    this.db.messages.forEach((m) => {
      if (m.conversation_id === conversationId && m.sender_id !== currentUserId && !m.is_read) {
        m.is_read = true;
        changed.push(m);
      }
    });
    if (changed.length === 0) return;
    await this.persist();
    const subs = this.updateListeners.get(conversationId);
    if (subs) changed.forEach((m) => subs.forEach((fn) => fn({ ...m })));
  }

  subscribeToMessages(
    conversationId: string,
    callback: (message: Message) => void,
    onUpdate?: (message: Message) => void
  ): () => void {
    if (!this.listeners.has(conversationId)) {
      this.listeners.set(conversationId, new Set());
    }
    this.listeners.get(conversationId)!.add(callback);
    if (onUpdate) {
      if (!this.updateListeners.has(conversationId)) {
        this.updateListeners.set(conversationId, new Set());
      }
      this.updateListeners.get(conversationId)!.add(onUpdate);
    }

    return () => {
      const set = this.listeners.get(conversationId);
      if (set) {
        set.delete(callback);
        if (set.size === 0) this.listeners.delete(conversationId);
      }
      if (onUpdate) {
        const up = this.updateListeners.get(conversationId);
        if (up) {
          up.delete(onUpdate);
          if (up.size === 0) this.updateListeners.delete(conversationId);
        }
      }
    };
  }
}

export const MockBackend = new MockBackendEngine();