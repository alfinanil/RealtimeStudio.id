import { fetchWithRetry } from "@/utils/network";
import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith("http") &&
  !supabaseUrl.includes("placeholder"),
);

/**
 * Adapter penyimpanan token Supabase memakai SecureStore (Modul 4: secure token storage).
 * Sesi Supabase (JSON) bisa lebih dari 2 KB, batas aman SecureStore, jadi nilainya
 * dipecah menjadi beberapa bagian kecil lalu digabung lagi saat dibaca.
 */
const CHUNK_SIZE = 1500;

async function removeChunks(key: string): Promise<void> {
  const countRaw = await SecureStore.getItemAsync(`${key}.count`);
  const count = countRaw ? parseInt(countRaw, 10) : 0;
  for (let i = 0; i < count; i++) {
    await SecureStore.deleteItemAsync(`${key}.${i}`);
  }
  await SecureStore.deleteItemAsync(`${key}.count`);
}

const secureStorage = {
  async getItem(key: string): Promise<string | null> {
    const countRaw = await SecureStore.getItemAsync(`${key}.count`);
    if (!countRaw) return null;

    const count = parseInt(countRaw, 10);
    const parts: string[] = [];
    for (let i = 0; i < count; i++) {
      const part = await SecureStore.getItemAsync(`${key}.${i}`);
      if (part === null) return null; // data rusak: anggap tidak ada sesi
      parts.push(part);
    }
    return parts.join("");
  },

  async setItem(key: string, value: string): Promise<void> {
    await removeChunks(key);
    const count = Math.ceil(value.length / CHUNK_SIZE);
    for (let i = 0; i < count; i++) {
      await SecureStore.setItemAsync(
        `${key}.${i}`,
        value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE),
      );
    }
    await SecureStore.setItemAsync(`${key}.count`, String(count));
  },

  async removeItem(key: string): Promise<void> {
    await removeChunks(key);
  },
};

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      // Semua request Supabase: timeout 10 dtk (baca) / 30 dtk (tulis) + retry untuk GET.
      global: { fetch: (input, init) => fetchWithRetry(input, init) },
      auth: {
        // Di web SecureStore tidak tersedia; pakai penyimpanan bawaan Supabase.
        storage: Platform.OS === "web" ? undefined : secureStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: Platform.OS === "web",
      },
    })
  : null;
