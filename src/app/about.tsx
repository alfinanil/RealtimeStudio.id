import { Header } from "@/components/common/Header";
import {
  BorderRadius,
  Spacing,
  TouchTarget,
  Typography,
} from "@/constants/theme";
import { useAppTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface FAQItem {
  q: string;
  a: string;
}

const FAQS: FAQItem[] = [
  {
    q: "Bagaimana cara menghubungi vendor yang saya minati?",
    a: 'Buka halaman detail vendor yang ingin Anda tuju, kemudian tekan tombol "Chat Vendor" di bagian bawah. Anda dapat langsung berkonsultasi mengenai ketersediaan jadwal, request pricelist, atau penawaran khusus.',
  },
  {
    q: "Apakah pembayaran dilakukan di dalam aplikasi?",
    a: "Sesuai dengan batasan sistem (BS-05), Realtime.Studio tidak memproses transaksi pembayaran maupun pemesanan berbayar di dalam aplikasi. Aplikasi ini berfungsi sebagai wadah penemuan, perbandingan portofolio, dan komunikasi langsung antara pelanggan dan penyedia jasa acara.",
  },
  {
    q: "Bagaimana alur pendaftaran untuk pemilik usaha (Vendor)?",
    a: 'Pilih "Daftar Akun Baru" lalu pilih peran "Vendor Jasa". Lengkapi nama usaha, kategori, dan kota asal. Profil Anda akan berstatus "Menunggu Verifikasi" terlebih dahulu sampai diverifikasi oleh Administrator sebelum tampil secara publik.',
  },
  {
    q: "Berapa lama proses verifikasi vendor?",
    a: "Pemeriksaan kelayakan profil dan kelengkapan kontak vendor oleh Admin umumnya berlangsung dalam 1x24 jam kerja.",
  },
  {
    q: "Bagaimana cara memberikan ulasan dan rating pada vendor?",
    a: 'Masuk sebagai Customer, buka profil vendor yang pernah Anda gunakan jasanya, lalu pada tab "Ulasan" tekan tombol "+ Tulis Ulasan". Anda dapat memilih nilai bintang 1 sampai 5 serta memberikan komentar testimoni.',
  },
];

export default function AboutScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={[styles.safeArea, { backgroundColor: colors.card }]}
    >
      <Header title="Tentang & Bantuan" showBack onBack={() => router.back()} />

      <ScrollView
        contentContainerStyle={styles.content}
        style={{ backgroundColor: colors.background }}
      >
        {/* App Logo & Purpose (SKPL Bab I & II) */}
        <View
          style={[
            styles.appBox,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Image
            source={require("../../assets/images/logo-mark.png")}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <Text style={[styles.appName, { color: colors.text }]}>
            Realtime.Studio
          </Text>
          <Text style={[styles.appVersion, { color: colors.primary }]}>
            Versi 1.0.0
          </Text>
          <Text style={[styles.appDesc, { color: colors.textSecondary }]}>
            Platform mobile terpadu yang mempertemukan penyedia jasa acara
            (katering, dekorasi, fotografer, MUA, dan lainnya) dengan calon
            pelanggan secara cepat, transparan, dan terstruktur dengan fitur
            obrolan realtime.
          </Text>

          {/* Interactive Actions: Replay Splash Animation & Onboarding */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              onPress={() => router.push("/")}
              style={[
                styles.miniButton,
                {
                  backgroundColor: colors.primaryLight,
                  borderColor: colors.primary,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Putar Animasi Splash Screen"
            >
              <Ionicons
                name="play-circle-outline"
                size={18}
                color={colors.primary}
              />
              <Text style={[styles.miniButtonText, { color: colors.primary }]}>
                Animasi Splash
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/onboarding")}
              style={[
                styles.miniButton,
                {
                  backgroundColor: colors.cardElevated,
                  borderColor: colors.border,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Lihat Panduan Onboarding"
            >
              <Ionicons name="book-outline" size={18} color={colors.text} />
              <Text style={[styles.miniButtonText, { color: colors.text }]}>
                Panduan Mulai
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Academic Team Attribution (SKPL Cover Page) */}
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.sectionHeaderRow}>
            <Ionicons name="school-outline" size={20} color={colors.primary} />
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.text, marginLeft: 8 },
              ]}
            >
              Tim Pengembang
            </Text>
          </View>
          <Text
            style={[styles.institutionText, { color: colors.textSecondary }]}
          >
            Universitas Muhammadiyah Malang • Program Studi Informatika • 2026
          </Text>

          <View style={styles.teamList}>
            <View style={styles.teamItem}>
              <Text style={[styles.teamName, { color: colors.text }]}>
                • Arkan Alsafi Sulaksono
              </Text>
              <Text style={[styles.teamNim, { color: colors.textMuted }]}>
                NIM: 202210370311130
              </Text>
            </View>
            <View style={styles.teamItem}>
              <Text style={[styles.teamName, { color: colors.text }]}>
                • Dhea Rengganis Tri Wahyuni
              </Text>
              <Text style={[styles.teamNim, { color: colors.textMuted }]}>
                NIM: 202410370110349
              </Text>
            </View>
            <View style={styles.teamItem}>
              <Text style={[styles.teamName, { color: colors.text }]}>
                • Alfina Nil Husna
              </Text>
              <Text style={[styles.teamNim, { color: colors.textMuted }]}>
                NIM: 202410370110368
              </Text>
            </View>
          </View>
        </View>

        {/* FAQ Accordion (KF-32) */}
        <View style={styles.faqSection}>
          <Text style={[styles.faqHeading, { color: colors.text }]}>
            Pertanyaan yang Sering Diajukan (FAQ)
          </Text>

          {FAQS.map((faq, idx) => {
            const isExpanded = expandedFaq === idx;
            return (
              <View
                key={idx}
                style={[
                  styles.faqItem,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => toggleFaq(idx)}
                  style={styles.faqQuestionRow}
                  accessibilityRole="button"
                  accessibilityLabel={faq.q}
                >
                  <Text style={[styles.faqQuestion, { color: colors.text }]}>
                    {faq.q}
                  </Text>
                  <Ionicons
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={20}
                    color={colors.primary}
                  />
                </TouchableOpacity>

                {isExpanded && (
                  <View
                    style={[
                      styles.faqAnswerContainer,
                      { borderTopColor: colors.border },
                    ]}
                  >
                    <Text
                      style={[
                        styles.faqAnswer,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {faq.a}
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* Support & Contact */}
        <View
          style={[
            styles.contactCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.contactTitle, { color: colors.text }]}>
            Butuh Bantuan Lainnya?
          </Text>
          <Text style={[styles.contactDesc, { color: colors.textSecondary }]}>
            Hubungi tim dukungan kami melalui email di support@realtime.studio
            atau layanan pengaduan kampus UMM Informatika.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl + 40,
  },
  appBox: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  logoImage: {
    width: 120,
    height: 71,
    marginBottom: Spacing.md,
  },
  appName: {
    fontSize: Typography.xxl,
    fontWeight: "800",
    marginBottom: 2,
  },
  appVersion: {
    fontSize: Typography.xs,
    fontWeight: "700",
    marginBottom: Spacing.md,
  },
  appDesc: {
    fontSize: Typography.sm,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
  },
  miniButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: 6,
  },
  miniButtonText: {
    fontSize: Typography.xs,
    fontWeight: "700",
  },
  sectionCard: {
    padding: Spacing.base,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: Typography.base,
    fontWeight: "700",
  },
  institutionText: {
    fontSize: Typography.xs,
    marginBottom: Spacing.md,
  },
  teamList: {
    gap: 8,
  },
  teamItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  teamName: {
    fontSize: Typography.sm,
    fontWeight: "600",
  },
  teamNim: {
    fontSize: Typography.xs,
  },
  faqSection: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  faqHeading: {
    fontSize: Typography.base,
    fontWeight: "700",
    marginBottom: Spacing.md,
  },
  faqItem: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.sm,
    overflow: "hidden",
  },
  faqQuestionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.md,
    minHeight: TouchTarget.minSize,
  },
  faqQuestion: {
    fontSize: Typography.sm,
    fontWeight: "700",
    flex: 1,
    marginRight: 10,
    lineHeight: 20,
  },
  faqAnswerContainer: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    paddingTop: Spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  faqAnswer: {
    fontSize: Typography.sm,
    lineHeight: 22,
  },
  contactCard: {
    padding: Spacing.base,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  contactTitle: {
    fontSize: Typography.base,
    fontWeight: "700",
    marginBottom: 4,
  },
  contactDesc: {
    fontSize: Typography.sm,
    lineHeight: 20,
  },
});
