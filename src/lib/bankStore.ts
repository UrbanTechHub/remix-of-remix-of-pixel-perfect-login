import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export type Profile = {
  id: string;
  email: string | null;
  phone: string | null;
  full_name: string | null;
  account_last4: string;
  transfer_pin: string;
  otp_code: string | null;
  checking_balance: number;
  savings_balance: number;
  account_locked?: boolean;
  transfer_disabled?: boolean;
};

export type Transaction = {
  id: string;
  user_id: string;
  account: "checking" | "savings";
  description: string;
  amount: number;
  memo: string | null;
  type: string | null;
  created_at: string;
};

export function formatCurrency(n: number) {
  return Number(n).toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      setProfile(null);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", u.user.id)
      .maybeSingle();
    if (!error && data) {
      setProfile({
        ...data,
        checking_balance: Number(data.checking_balance),
        savings_balance: Number(data.savings_balance),
      } as Profile);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        refresh();
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [refresh]);

  return { profile, loading, refresh };
}

export function useTransactions(account?: "checking" | "savings") {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      setTransactions([]);
      setLoading(false);
      return;
    }
    let q = supabase
      .from("transactions")
      .select("*")
      .eq("user_id", u.user.id)
      .order("created_at", { ascending: false });
    if (account) q = q.eq("account", account);
    const { data } = await q;
    setTransactions(
      (data ?? []).map((t) => ({ ...t, amount: Number(t.amount) }) as Transaction),
    );
    setLoading(false);
  }, [account]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { transactions, loading, refresh };
}

export async function createTransfer(input: {
  account: "checking" | "savings";
  amount: number;
  description: string;
  memo?: string;
  type: string;
  pin: string;
}) {
  const { data, error } = await supabase.rpc("create_transfer", {
    p_account: input.account,
    p_amount: input.amount,
    p_description: input.description,
    p_memo: input.memo ?? "",
    p_type: input.type,
    p_pin: input.pin,
  });
  if (error) throw error;
  return data;
}
