// Supabase Edge Function: kirim push lewat Expo Push Service.
// Dipanggil oleh Database Webhook:
//   - INSERT pada public.messages  -> notifikasi chat untuk lawan bicara
//   - INSERT pada public.vendors   -> notifikasi ke semua admin: ada vendor baru menunggu verifikasi
//   - UPDATE pada public.vendors   -> notifikasi hasil verifikasi untuk pemilik vendor,
//                                     atau "info usaha diperbarui" untuk pelanggan yang memfavoritkan vendor
//   - INSERT pada public.vendor_photos -> "portofolio baru" untuk pelanggan yang memfavoritkan vendor
//   - INSERT pada public.vendor_items  -> "layanan baru" untuk pelanggan yang memfavoritkan vendor
import { createClient } from "npm:@supabase/supabase-js@2";

const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

type PushMessage = {
  title: string;
  body: string;
  data: Record<string, unknown>;
};

async function sendToUser(userId: string, msg: PushMessage) {
  const { data: profile } = await admin
    .from("profiles")
    .select("expo_push_token")
    .eq("id", userId)
    .maybeSingle();

  const token = profile?.expo_push_token as string | null | undefined;
  if (!token || !token.startsWith("ExponentPushToken["))
    return { skipped: "no-token" };

  const res = await fetch(EXPO_PUSH_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify([
      { to: token, sound: "default", channelId: "default", ...msg },
    ]),
  });
  const json = await res.json().catch(() => null);

  // Token kedaluwarsa/aplikasi dihapus: bersihkan supaya tidak dikirimi lagi.
  const ticket = json?.data?.[0];
  if (
    ticket?.status === "error" &&
    ticket?.details?.error === "DeviceNotRegistered"
  ) {
    await admin
      .from("profiles")
      .update({ expo_push_token: null })
      .eq("id", userId);
  }
  return json;
}

const short = (t: string, n = 100) =>
  t.length > n ? t.slice(0, n - 1) + "…" : t;

async function handleNewMessage(record: any) {
  const { data: conv } = await admin
    .from("conversations")
    .select("id, customer_id, vendor_id, vendors(owner_id, name)")
    .eq("id", record.conversation_id)
    .single();
  if (!conv) return { skipped: "no-conversation" };

  const vendor: any = Array.isArray(conv.vendors)
    ? conv.vendors[0]
    : conv.vendors;
  const senderIsCustomer = record.sender_id === conv.customer_id;

  // Penerima = lawan bicara pengirim.
  const recipientId = senderIsCustomer ? vendor?.owner_id : conv.customer_id;
  if (!recipientId || recipientId === record.sender_id)
    return { skipped: "no-recipient" };

  let title = vendor?.name ?? "Vendor";
  if (senderIsCustomer) {
    const { data: sender } = await admin
      .from("profiles")
      .select("full_name")
      .eq("id", record.sender_id)
      .maybeSingle();
    title = sender?.full_name || "Pelanggan";
  }

  return sendToUser(recipientId, {
    title,
    body: short(record.content),
    data: { screen: `/chat/${conv.id}`, conversationId: conv.id, type: "chat" },
  });
}

async function handleNewVendor(record: any) {
  // Hanya vendor yang menunggu verifikasi; data hasil import/seed tidak memicu notifikasi.
  if (record.verification_status !== "pending")
    return { skipped: "not-pending" };

  const { data: admins } = await admin
    .from("profiles")
    .select("id")
    .eq("role", "admin")
    .eq("is_active", true);
  if (!admins?.length) return { skipped: "no-admin" };

  return Promise.all(
    admins.map((a: { id: string }) =>
      sendToUser(a.id, {
        title: "Vendor baru menunggu verifikasi",
        body: `${record.name}${record.city ? " (" + record.city + ")" : ""} baru mendaftar.`,
        data: { screen: "/(admin)/verify-vendors", type: "new-vendor" },
      }),
    ),
  );
}

// ---------------------------------------------------------------------------
// Vendor Update Alert: pelanggan yang memfavoritkan vendor diberi tahu bila vendor
// menambah foto portofolio, menambah layanan, atau memperbarui informasi usahanya.
// ---------------------------------------------------------------------------

// Kolom informasi usaha yang dianggap "pembaruan" (view_count, rating, dll. tidak dihitung).
const BUSINESS_FIELDS = [
  "description",
  "specification",
  "address",
  "city",
  "service_area",
  "contact_phone",
  "opening_hours",
  "price_min",
  "price_max",
  "cover_url",
];

// Jeda minimal antar notifikasi sejenis dari vendor yang sama (mencegah spam saat vendor mengunggah banyak foto).
const ALERT_COOLDOWN_MINUTES = 10;

async function inCooldown(vendorId: string, kind: string): Promise<boolean> {
  const { data } = await admin
    .from("vendor_alert_log")
    .select("sent_at")
    .eq("vendor_id", vendorId)
    .eq("kind", kind)
    .maybeSingle();
  if (
    data &&
    Date.now() - new Date(data.sent_at).getTime() <
      ALERT_COOLDOWN_MINUTES * 60_000
  )
    return true;
  await admin.from("vendor_alert_log").upsert({
    vendor_id: vendorId,
    kind,
    sent_at: new Date().toISOString(),
  });
  return false;
}

async function notifyFollowers(
  vendorId: string,
  kind: "photo" | "item" | "info",
  title: string,
  makeBody: (vendorName: string) => string,
) {
  const { data: vendor } = await admin
    .from("vendors")
    .select("id, name, verification_status")
    .eq("id", vendorId)
    .maybeSingle();
  if (!vendor || vendor.verification_status !== "verified")
    return { skipped: "vendor-not-verified" };

  const { data: favs } = await admin
    .from("favorites")
    .select("customer_id")
    .eq("vendor_id", vendorId);
  if (!favs?.length) return { skipped: "no-followers" };

  if (await inCooldown(vendorId, kind)) return { skipped: "cooldown" };

  return Promise.all(
    favs.map((f: { customer_id: string }) =>
      sendToUser(f.customer_id, {
        title,
        body: short(makeBody(vendor.name)),
        data: {
          screen: `/vendor/${vendorId}`,
          type: "vendor-update",
          kind,
          vendorId,
        },
      }),
    ),
  );
}

function handleNewPhoto(record: any) {
  return notifyFollowers(
    record.vendor_id,
    "photo",
    "Portofolio baru 📸",
    (name) => `${name} menambahkan foto portofolio baru.`,
  );
}

function handleNewItem(record: any) {
  if (record.is_active === false) return { skipped: "inactive-item" };
  return notifyFollowers(
    record.vendor_id,
    "item",
    "Layanan baru ✨",
    (name) => `${name} menambahkan layanan "${record.name}".`,
  );
}

async function handleVendorUpdate(record: any, old: any) {
  if (!old) return { skipped: "no-old-record" };

  // Status verifikasi tidak berubah: cek apakah ini pembaruan informasi usaha.
  if (record.verification_status === old.verification_status) {
    const changed = BUSINESS_FIELDS.some((f) => record[f] !== old[f]);
    if (!changed) return { skipped: "no-business-change" };
    return notifyFollowers(
      record.id,
      "info",
      "Info usaha diperbarui",
      (name) => `${name} memperbarui informasi usahanya.`,
    );
  }

  if (record.verification_status === "verified") {
    return sendToUser(record.owner_id, {
      title: "Akun vendor terverifikasi ✅",
      body: `${record.name} sudah tampil di pencarian pelanggan.`,
      data: {
        screen: "/(tabs)/vendor-dash",
        type: "verification",
        status: "verified",
      },
    });
  }
  if (record.verification_status === "rejected") {
    return sendToUser(record.owner_id, {
      title: "Verifikasi vendor ditolak",
      body: short(
        record.rejection_reason ||
          "Lengkapi profil usahamu lalu ajukan kembali.",
      ),
      data: {
        screen: "/(tabs)/vendor-dash",
        type: "verification",
        status: "rejected",
      },
    });
  }
  return { skipped: "status-not-notifiable" };
}

Deno.serve(async (req) => {
  // Hanya Database Webhook kita yang boleh memanggil fungsi ini.
  if (req.headers.get("x-webhook-secret") !== Deno.env.get("WEBHOOK_SECRET")) {
    return new Response("forbidden", { status: 403 });
  }

  try {
    const payload = await req.json(); // { type, table, record, old_record }
    let result: unknown = { skipped: "unhandled" };

    if (payload.table === "messages" && payload.type === "INSERT") {
      result = await handleNewMessage(payload.record);
    } else if (payload.table === "vendors" && payload.type === "INSERT") {
      result = await handleNewVendor(payload.record);
    } else if (payload.table === "vendors" && payload.type === "UPDATE") {
      result = await handleVendorUpdate(payload.record, payload.old_record);
    } else if (payload.table === "vendor_photos" && payload.type === "INSERT") {
      result = await handleNewPhoto(payload.record);
    } else if (payload.table === "vendor_items" && payload.type === "INSERT") {
      result = await handleNewItem(payload.record);
    }
    return new Response(JSON.stringify(result), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error(e);
    return new Response("error", { status: 500 });
  }
});
