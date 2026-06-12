import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/PageShell";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/lib/bankStore";

export const Route = createFileRoute("/_authenticated/deposit-checks")({
  head: () => ({ meta: [{ title: "Bank of America | Deposit Checks" }] }),
  component: DepositChecksPage,
});

function DepositChecksPage() {
  const navigate = useNavigate();
  const { profile, refresh } = useProfile();
  const [account, setAccount] = useState<"checking" | "savings">("checking");
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const amt = parseFloat(amount);
    if (!profile || Number.isNaN(amt) || amt <= 0) { setError("Enter a valid amount"); return; }
    setSubmitting(true);
    try {
      const payload = account === "checking"
        ? { checking_balance: Number(profile.checking_balance) + amt }
        : { savings_balance: Number(profile.savings_balance) + amt };
      const { error: upErr } = await supabase.from("profiles")
        .update(payload).eq("id", profile.id);
      if (upErr) throw upErr;
      const { error: txErr } = await supabase.from("transactions").insert({
        user_id: profile.id, account, description: "Mobile Check Deposit", amount: amt, type: "deposit",
      });
      if (txErr) throw txErr;
      await refresh();
      setDone(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to deposit");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <PageShell title="Deposit Checks">
        <section className="bg-white rounded-md shadow-sm p-6 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#0a7a2f] text-white flex items-center justify-center text-[28px]">✓</div>
          <h2 className="mt-3 text-[18px] font-bold">Deposit submitted</h2>
          <p className="mt-2 text-[14px] text-[#555]">${Number(amount).toFixed(2)} has been credited to your {account} account.</p>
          <button onClick={() => navigate({ to: "/dashboard" })}
            className="mt-5 bg-[#e31837] text-white font-semibold text-[14px] px-5 py-2 rounded-full">
            Back to Accounts
          </button>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell title="Deposit Checks">
      <form onSubmit={submit} className="bg-white rounded-md shadow-sm p-4 space-y-4">
        <div>
          <label className="block text-[12px] font-semibold text-[#555] uppercase">Deposit to</label>
          <select value={account} onChange={(e) => setAccount(e.target.value as "checking" | "savings")}
            className="mt-1 w-full border border-[#ccc] rounded px-3 py-2 text-[14px]">
            <option value="checking">Business Adv Checking</option>
            <option value="savings">Business Adv Savings</option>
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-[#555] uppercase">Amount ($)</label>
          <input type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)}
            className="mt-1 w-full border border-[#ccc] rounded px-3 py-2 text-[14px]" required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="border-2 border-dashed border-[#ccc] rounded p-4 text-center text-[12px] text-[#666]">
            Front of check<br/>(camera)
          </div>
          <div className="border-2 border-dashed border-[#ccc] rounded p-4 text-center text-[12px] text-[#666]">
            Back of check<br/>(camera)
          </div>
        </div>
        {error && <div className="text-[13px] text-[#a51c30]">{error}</div>}
        <button type="submit" disabled={submitting}
          className="w-full bg-[#e31837] disabled:opacity-60 text-white font-semibold text-[15px] py-3 rounded-full">
          {submitting ? "Submitting…" : "Submit Deposit"}
        </button>
      </form>
    </PageShell>
  );
}
