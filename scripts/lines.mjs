// Muestra las líneas telefónicas y cómo contestan (solo lectura).
//
// Uso:
//   node --env-file=.env.local scripts/lines.mjs
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Falta NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local");
  process.exit(1);
}

const supa = createClient(url, key, { auth: { persistSession: false } });
const { data, error } = await supa
  .from("phone_lines")
  .select("phone_number, business_name, answer_mode")
  .order("business_name");
if (error) {
  console.error("Error de Supabase:", error.message);
  process.exit(1);
}
console.table(data);
