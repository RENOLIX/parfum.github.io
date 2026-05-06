import { createClient } from "@supabase/supabase-js";
import { PRODUCTS } from "@/lib/products";
import type {
  AdminRole,
  AdminUserRecord,
  CartItem,
  ContactMessageRecord,
  OrderRecord,
  OrderStatus,
  ProductCategory,
  ProductRecord,
  ShippingAddress,
} from "@/types";

const SUPABASE_URL = "https://ciyicvajhvrhnbwxyexg.supabase.co";
const SUPABASE_KEY = "sb_publishable_vd2nIrnayn9uhWMusdZ17w_ETTCW8zB";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export function createSecondarySupabaseClient() {
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

function parseArray(value: unknown) {
  return Array.isArray(value) ? value.map(String) : [];
}

function parseProduct(row: Record<string, unknown>): ProductRecord {
  const imageUrl = String(row.image_url ?? "");
  const imageUrls = parseArray(row.image_urls).filter(Boolean);
  const gallery = imageUrls.length ? imageUrls : imageUrl ? [imageUrl] : [];

  return {
    id: String(row.id ?? ""),
    name: String(row.name ?? ""),
    brand: String(row.brand ?? "MAISON ÉLIXIR"),
    price: Number(row.price ?? 0),
    size: String(row.size ?? "100 ml"),
    category: String(row.category ?? "unisexe") as ProductCategory,
    notesTop: parseArray(row.notes_top),
    notesHeart: parseArray(row.notes_heart),
    notesBase: parseArray(row.notes_base),
    description: String(row.description ?? ""),
    badge: row.badge ? String(row.badge) : undefined,
    stock: Number(row.stock ?? 0),
    active: row.active !== false,
    imageUrl: imageUrl || gallery[0] || "",
    imageUrls: gallery,
    createdAt: row.created_at ? String(row.created_at) : undefined,
  };
}

function serializeProduct(input: Omit<ProductRecord, "createdAt">) {
  const imageUrls = input.imageUrls?.length
    ? input.imageUrls.filter(Boolean)
    : input.imageUrl
      ? [input.imageUrl]
      : [];

  return {
    id: input.id,
    name: input.name,
    brand: input.brand,
    price: input.price,
    size: input.size,
    category: input.category,
    notes_top: input.notesTop,
    notes_heart: input.notesHeart,
    notes_base: input.notesBase,
    description: input.description,
    badge: input.badge ?? null,
    stock: input.stock,
    active: input.active,
    image_url: input.imageUrl || imageUrls[0] || "",
    image_urls: imageUrls,
  };
}

function parseOrder(row: Record<string, unknown>): OrderRecord {
  return {
    id: String(row.id ?? ""),
    orderNumber: String(row.order_number ?? ""),
    customerName: String(row.customer_name ?? ""),
    customerPhone: String(row.customer_phone ?? ""),
    items: Array.isArray(row.items) ? row.items as CartItem[] : [],
    subtotal: Number(row.subtotal ?? 0),
    shippingCost: Number(row.shipping_cost ?? 0),
    total: Number(row.total ?? 0),
    status: String(row.status ?? "pending") as OrderStatus,
    shippingAddress: row.shipping_address as ShippingAddress,
    paymentMethod: "cash_on_delivery",
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

function parseAdminUser(row: Record<string, unknown>): AdminUserRecord {
  return {
    userId: String(row.user_id ?? ""),
    email: String(row.email ?? ""),
    role: String(row.role ?? "customer") as AdminRole,
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

function parseContactMessage(row: Record<string, unknown>): ContactMessageRecord {
  return {
    id: String(row.id ?? ""),
    name: String(row.name ?? ""),
    phone: String(row.phone ?? ""),
    message: String(row.message ?? ""),
    status: String(row.status ?? "new") as ContactMessageRecord["status"],
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export async function fetchPublicProducts() {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false });

  if (error) return PRODUCTS;
  const products = (data ?? []).map((row) => parseProduct(row as Record<string, unknown>));
  return products.length ? products : PRODUCTS;
}

export async function fetchAdminProducts() {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => parseProduct(row as Record<string, unknown>));
}

export async function saveProduct(product: Omit<ProductRecord, "createdAt">) {
  const { data, error } = await supabase
    .from("products")
    .upsert(serializeProduct(product))
    .select()
    .single();
  if (error) throw new Error(error.message);
  return parseProduct(data as Record<string, unknown>);
}

export async function uploadProductImage(file: File, productId: string) {
  const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const safeName = `${productId}-${Date.now()}.${extension}`;
  const path = `products/${safeName}`;
  const { error } = await supabase.storage
    .from("product-images")
    .upload(path, file, {
      cacheControl: "31536000",
      upsert: true,
    });

  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from("product-images").getPublicUrl(path);
  return data.publicUrl;
}

export async function deleteProduct(id: string) {
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function seedDefaultProducts() {
  const { error } = await supabase
    .from("products")
    .upsert(PRODUCTS.map((product) => serializeProduct(product)));
  if (error) throw new Error(error.message);
}

function makeOrderNumber() {
  return `ELX-${Date.now().toString().slice(-8)}`;
}

export async function createOrder(input: {
  customerName: string;
  customerPhone: string;
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  shippingAddress: ShippingAddress;
}) {
  const payload = {
    order_number: makeOrderNumber(),
    customer_name: input.customerName,
    customer_phone: input.customerPhone,
    items: input.items,
    subtotal: input.subtotal,
    shipping_cost: input.shippingCost,
    total: input.total,
    status: "pending",
    shipping_address: input.shippingAddress,
    payment_method: "cash_on_delivery",
  };

  const { data, error } = await supabase.from("orders").insert(payload).select().single();
  if (error) throw new Error(error.message);
  return parseOrder(data as Record<string, unknown>);
}

export async function fetchOrders() {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => parseOrder(row as Record<string, unknown>));
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function fetchAdminUsers() {
  const { data, error } = await supabase
    .from("admin_users")
    .select("user_id,email,role,created_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => parseAdminUser(row as Record<string, unknown>));
}

export async function createAdminUser(email: string, password: string, role: AdminRole) {
  const cleanEmail = email.trim().toLowerCase();
  const worker = createSecondarySupabaseClient();
  const { data, error } = await worker.auth.signUp({
    email: cleanEmail,
    password,
    options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
  });
  if (error) throw new Error(error.message);
  if (!data.user?.id) throw new Error("Utilisateur créé sans identifiant Supabase.");

  const { error: roleError } = await supabase.from("admin_users").upsert({
    user_id: data.user.id,
    email: cleanEmail,
    role,
  });
  if (roleError) throw new Error(roleError.message);
}

export async function updateAdminUserRole(userId: string, role: AdminRole) {
  const { error } = await supabase.from("admin_users").update({ role }).eq("user_id", userId);
  if (error) throw new Error(error.message);
}

export async function getCurrentAdminRole(userId: string) {
  const { data, error } = await supabase
    .from("admin_users")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !data?.role) return null;
  return String(data.role) as AdminRole;
}

export async function getHeroImage() {
  const { data } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "hero_image")
    .maybeSingle();
  const value = data?.value as { url?: string } | null;
  return value?.url ?? null;
}

export async function saveHeroImage(url: string) {
  const { error } = await supabase.from("site_settings").upsert({
    key: "hero_image",
    value: { url },
  });
  if (error) throw new Error(error.message);
}

export async function createContactMessage(input: {
  name: string;
  phone: string;
  message: string;
}) {
  const { data, error } = await supabase
    .from("contact_messages")
    .insert({
      name: input.name,
      phone: input.phone,
      message: input.message,
      status: "new",
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return parseContactMessage(data as Record<string, unknown>);
}

export async function fetchContactMessages() {
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => parseContactMessage(row as Record<string, unknown>));
}

export async function updateContactMessageStatus(
  id: string,
  status: ContactMessageRecord["status"],
) {
  const { error } = await supabase.from("contact_messages").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
}
