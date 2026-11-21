import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

type PickOptions = {
  allowsEditing?: boolean;
  aspect?: [number, number];
  quality?: number;
};

/**
 * Buka galeri dan kembalikan URI foto, atau null kalau dibatalkan/gagal.
 *
 * Catatan: launchImageLibraryAsync memakai photo picker bawaan sistem
 * (Android 13+ / iOS PHPicker) yang TIDAK butuh izin galeri. Karena itu izin
 * hanya diminta sebagai langkah tambahan dan tidak pernah memblokir pemilih foto.
 */
export async function pickImageFromGallery(
  options: PickOptions = {}
): Promise<string | null> {
  // 1. Izin (opsional). Dibungkus try/catch agar error di Expo Go tidak menghentikan alur.
  try {
    const current = await ImagePicker.getMediaLibraryPermissionsAsync();
    if (!current.granted && current.canAskAgain) {
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    }
  } catch (e) {
    console.warn('[pickImage] izin galeri tidak bisa diminta:', e);
  }

  // 2. Buka pemilih foto
  try {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: options.allowsEditing ?? true,
      aspect: options.aspect,
      quality: options.quality ?? 0.8,
    });
    if (result.canceled) return null;
    return result.assets?.[0]?.uri ?? null;
  } catch (e) {
    console.warn('[pickImage] gagal membuka galeri:', e);
    Alert.alert('Gagal', 'Galeri tidak bisa dibuka. Coba lagi.');
    return null;
  }
}