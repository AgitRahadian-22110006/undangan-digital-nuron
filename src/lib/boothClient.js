import { createClient } from "@supabase/supabase-js";

// Proyek Supabase KHUSUS photobooth (organisasi terpisah dari ucapan).
// Sengaja tanpa cadangan ke proyek utama: kalau kosong, galeri saja yang nonaktif.
const url = import.meta.env.VITE_BOOTH_SUPABASE_URL;
const key = import.meta.env.VITE_BOOTH_SUPABASE_ANON_KEY;

export const boothSupabase = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;