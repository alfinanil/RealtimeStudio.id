export type UserRole = "customer" | "vendor" | "admin";

export type VerificationStatus = "pending" | "verified" | "rejected";

export interface Profile {
  id: string;
  full_name: string;
  email?: string;
  phone: string;
  avatar_url?: string;
  role: UserRole;
  is_active: boolean;
  expo_push_token?: string | null;
  last_seen_at?: string | null;
  created_at: string;
}

export interface VendorCategory {
  id: string;
  name: string;
  slug: string;
  icon: string;
}

export interface Vendor {
  id: string;
  owner_id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  specification: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  service_area: string;
  contact_phone: string;
  opening_hours: string;
  price_min: number;
  price_max: number;
  cover_url: string;
  verification_status: VerificationStatus;
  rejection_reason?: string;
  is_featured: boolean;
  view_count: number;
  created_at: string;

  // Computed / joined fields
  category_name?: string;
  rating_avg?: number;
  review_count?: number;
}

export interface VendorItem {
  id: string;
  vendor_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
}

export interface VendorPhoto {
  id: string;
  vendor_id: string;
  image_url: string;
  caption: string;
  created_at: string;
}

export interface Conversation {
  id: string;
  customer_id: string;
  vendor_id: string;
  last_message_at: string;
  created_at: string;

  // Joined fields
  customer?: Profile;
  vendor?: Vendor;
  last_message?: string;
  unread_count?: number;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface Favorite {
  id: string;
  customer_id: string;
  vendor_id: string;
  created_at: string;

  vendor?: Vendor;
}

export interface Review {
  id: string;
  vendor_id: string;
  customer_id: string;
  rating: number; // 1 to 5
  comment: string;
  is_hidden: boolean;
  created_at: string;

  customer?: Profile;
}

export interface AuthSession {
  user: Profile;
  token: string;
}

// --- Data wilayah dari API eksternal (Modul 3) ---
export interface Province {
  id: string;
  name: string;
}

export interface Regency {
  id: string;
  province_id: string;
  name: string;
}
