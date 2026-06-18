import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertAdmin(ctx: { supabase: any; userId: string }) {
  const { data, error } = await ctx.supabase.rpc("has_role", {
    _user_id: ctx.userId,
    _role: "admin",
  });
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden: admin only");
}

export const adminCheck = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    return { isAdmin: Boolean(data) };
  });

export const listUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: profiles, error } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return { profiles: profiles ?? [] };
  });

export const updateProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: {
    id: string;
    full_name?: string | null;
    email?: string | null;
    phone?: string | null;
    account_last4?: string;
    transfer_pin?: string;
    otp_code?: string | null;
    checking_balance?: number;
    savings_balance?: number;
    account_locked?: boolean;
    transfer_disabled?: boolean;
  }) => d)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { id, ...patch } = data;
    const { error } = await supabaseAdmin.from("profiles").update(patch).eq("id", id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adjustBalance = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: {
    user_id: string;
    account: "checking" | "savings";
    amount: number; // positive = credit, negative = debit
    description: string;
    memo?: string;
  }) => d)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const col = data.account === "checking" ? "checking_balance" : "savings_balance";
    const { data: prof, error: pErr } = await supabaseAdmin
      .from("profiles").select(col).eq("id", data.user_id).single();
    if (pErr) throw new Error(pErr.message);

    const current = Number((prof as any)[col]);
    const next = current + Number(data.amount);

    const patch: Record<string, number> = { [col]: next };
    const { error: uErr } = await supabaseAdmin
      .from("profiles").update(patch as any).eq("id", data.user_id);
    if (uErr) throw new Error(uErr.message);

    const { error: tErr } = await supabaseAdmin.from("transactions").insert({
      user_id: data.user_id,
      account: data.account,
      description: data.description,
      amount: data.amount,
      memo: data.memo ?? null,
      type: data.amount >= 0 ? "credit" : "debit",
      status: "completed",
    });
    if (tErr) throw new Error(tErr.message);
    return { ok: true, new_balance: next };
  });

export const listTransactions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { user_id?: string } | undefined) => d ?? {})
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let q = supabaseAdmin.from("transactions").select("*").order("created_at", { ascending: false }).limit(500);
    if (data?.user_id) q = q.eq("user_id", data.user_id);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return { transactions: rows ?? [] };
  });

export const updateTransaction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: {
    id: string;
    description?: string;
    amount?: number;
    memo?: string | null;
    type?: string | null;
    status?: string;
    account?: "checking" | "savings";
    created_at?: string;
  }) => d)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { id, ...patch } = data;
    const { error } = await supabaseAdmin.from("transactions").update(patch).eq("id", id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteTransaction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("transactions").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updateTransferStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; status: "pending" | "completed" | "failed" | "on_hold" | "reversed" }) => d)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("transactions").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const SAMPLE_MERCHANTS = [
  { d: "Starbucks Coffee", t: "debit", min: 4, max: 18 },
  { d: "Amazon.com", t: "debit", min: 12, max: 220 },
  { d: "Whole Foods Market", t: "debit", min: 25, max: 180 },
  { d: "Shell Gas Station", t: "debit", min: 20, max: 90 },
  { d: "Uber Trip", t: "debit", min: 8, max: 45 },
  { d: "Netflix Subscription", t: "debit", min: 15, max: 22 },
  { d: "Apple Store", t: "debit", min: 9, max: 350 },
  { d: "Payroll Deposit", t: "credit", min: 1200, max: 4500 },
  { d: "Zelle Transfer Received", t: "credit", min: 50, max: 800 },
  { d: "Interest Earned", t: "credit", min: 1, max: 25 },
  { d: "ATM Withdrawal", t: "debit", min: 40, max: 300 },
  { d: "Target", t: "debit", min: 15, max: 200 },
];

export const generateRandomTransactions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { user_id: string; count: number }) => d)
  .handler(async ({ context, data }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const count = Math.max(1, Math.min(50, Math.floor(data.count)));
    const rows = [];
    let checkingDelta = 0;
    let savingsDelta = 0;
    for (let i = 0; i < count; i++) {
      const m = SAMPLE_MERCHANTS[Math.floor(Math.random() * SAMPLE_MERCHANTS.length)];
      const raw = Math.random() * (m.max - m.min) + m.min;
      const amt = Math.round(raw * 100) / 100;
      const signed = m.t === "debit" ? -amt : amt;
      const account = Math.random() < 0.8 ? "checking" : "savings";
      if (account === "checking") checkingDelta += signed; else savingsDelta += signed;
      const daysAgo = Math.floor(Math.random() * 30);
      const ts = new Date(Date.now() - daysAgo * 86400000 - Math.random() * 86400000).toISOString();
      rows.push({
        user_id: data.user_id,
        account,
        description: m.d,
        amount: signed,
        type: m.t,
        memo: null,
        status: "completed",
        created_at: ts,
      });
    }
    const { error } = await supabaseAdmin.from("transactions").insert(rows);
    if (error) throw new Error(error.message);

    // Update balances
    const { data: prof, error: pErr } = await supabaseAdmin
      .from("profiles").select("checking_balance,savings_balance").eq("id", data.user_id).single();
    if (pErr) throw new Error(pErr.message);
    const { error: uErr } = await supabaseAdmin.from("profiles").update({
      checking_balance: Number(prof.checking_balance) + checkingDelta,
      savings_balance: Number(prof.savings_balance) + savingsDelta,
    }).eq("id", data.user_id);
    if (uErr) throw new Error(uErr.message);

    return { ok: true, inserted: rows.length };
  });
