import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Jika variabel belum diisi, undangan tetap tampil; hanya fitur ucapan yang nonaktif.
if (!url || !key) console.error("VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY belum diisi.");

export const supabase = url && key ? createClient(url, key) : null;
