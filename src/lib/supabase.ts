import { createClient } from "@supabase/supabase-js";

// This creates ONE connection to your Supabase database that the whole app
// reuses. It reads two values from .env.local (never hard-code secrets in code):
//
//   NEXT_PUBLIC_SUPABASE_URL       -> your project's address
//   NEXT_PUBLIC_SUPABASE_ANON_KEY  -> a public key that's safe to ship to browsers
//                                     (it's restricted by database rules we add in Phase 3)
//
// The "NEXT_PUBLIC_" prefix is a Next.js rule: only variables with that prefix
// are allowed to be used in browser (client) code. Since our form runs in the
// browser, both values need it.

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
