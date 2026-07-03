import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getRequest } from "@tanstack/react-start/server";
import type { Database } from "@/integrations/supabase/types";

type AdminContext = {
  supabase: SupabaseClient<Database>;
  userId: string;
};

function envValue(...names: string[]) {
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  for (const name of names) {
    const value = process.env[name] ?? metaEnv[name];
    if (value) return value;
  }
  return undefined;
}

export async function requireAdminContext(): Promise<AdminContext> {
  const request = getRequest();
  const authHeader = request?.headers?.get("authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    throw new Error("Please sign in again before opening the admin dashboard.");
  }

  const token = authHeader.replace("Bearer ", "").trim();
  if (!token) throw new Error("Please sign in again before opening the admin dashboard.");

  const supabaseUrl = envValue("SUPABASE_URL", "VITE_SUPABASE_URL");
  const publishableKey = envValue(
    "SUPABASE_PUBLISHABLE_KEY",
    "VITE_SUPABASE_PUBLISHABLE_KEY",
    "SUPABASE_ANON_KEY",
    "VITE_SUPABASE_ANON_KEY",
  );

  if (!supabaseUrl || !publishableKey) {
    throw new Error("Admin backend is missing its auth configuration.");
  }

  const supabase = createClient<Database>(supabaseUrl, publishableKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
  const userId = claimsData?.claims?.sub;
  if (claimsError || !userId) {
    throw new Error("Your admin session expired. Please sign in again.");
  }

  const { data: role, error: roleError } = await supabase
    .from("user_roles")
    .select("user_id")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();

  if (roleError) throw new Error(`Admin permission check failed: ${roleError.message}`);
  if (!role) throw new Error("This account is not an administrator.");

  return { supabase, userId };
}