import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  adminCheck, listUsers, updateProfile, adjustBalance,
  listTransactions, updateTransaction, deleteTransaction,
  updateTransferStatus, generateRandomTransactions,
} from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin Console" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminPage,
});

type Profile = {
  id: string; email: string | null; phone: string | null; full_name: string | null;
  account_last4: string; transfer_pin: string; otp_code: string | null;
  checking_balance: number; savings_balance: number; created_at: string;
  account_locked?: boolean; transfer_disabled?: boolean;
};
type Txn = {
  id: string; user_id: string; account: string; description: string;
  amount: number; memo: string | null; type: string | null;
  status: string; created_at: string;
};

const money = (n: number) => Number(n).toLocaleString("en-US", { style: "currency", currency: "USD" });

function AdminPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const check = useServerFn(adminCheck);
  const fetchUsers = useServerFn(listUsers);
  const fetchTxns = useServerFn(listTransactions);

  const { data: gate, isLoading: gateLoading, error: gateErr } = useQuery({
    queryKey: ["admin-check"],
    queryFn: () => check(),
    retry: false,
  });

  const isAdmin = gate?.isAdmin === true;

  const usersQ = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => fetchUsers(),
    enabled: isAdmin,
  });

  const [selected, setSelected] = useState<Profile | null>(null);
  const [tab, setTab] = useState<"profile" | "balance" | "txns" | "random">("profile");

  const txnsQ = useQuery({
    queryKey: ["admin-txns", selected?.id],
    queryFn: () => fetchTxns({ data: { user_id: selected!.id } }),
    enabled: !!selected,
  });

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/admin-login" });
  }

  if (gateLoading) {
    return <div className="min-h-screen bg-slate-950 text-slate-200 flex items-center justify-center">Checking access...</div>;
  }
  if (gateErr || !isAdmin) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col items-center justify-center gap-3 p-6">
        <h1 className="text-2xl font-bold">Access denied</h1>
        <p className="text-slate-400 text-sm">You are not signed in as an administrator.</p>
        <Link to="/admin-login" className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded text-white text-sm">Go to admin login</Link>
      </div>
    );
  }

  const users: Profile[] = (usersQ.data?.profiles ?? []) as Profile[];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Admin Console</h1>
            <p className="text-xs text-slate-400">Bank operations & user management</p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-400">{users.length} users</span>
            <button onClick={() => qc.invalidateQueries({ queryKey: ["admin-users"] })} className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700">Refresh</button>
            <button onClick={signOut} className="px-3 py-1.5 rounded bg-red-600 hover:bg-red-500">Sign out</button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-12 gap-6">
        {/* Users list */}
        <aside className="col-span-12 lg:col-span-4">
          <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 text-sm font-semibold">All Users</div>
            <div className="divide-y divide-slate-800 max-h-[70vh] overflow-y-auto">
              {usersQ.isLoading && <div className="p-4 text-sm text-slate-400">Loading…</div>}
              {usersQ.error && <div className="p-4 text-sm text-red-400">{(usersQ.error as Error).message}</div>}
              {users.map((u) => (
                <button
                  key={u.id}
                  onClick={() => { setSelected(u); setTab("profile"); }}
                  className={`w-full text-left px-4 py-3 hover:bg-slate-800 transition ${selected?.id === u.id ? "bg-slate-800" : ""}`}
                >
                  <div className="font-medium text-sm">{u.full_name || u.email || "Unnamed"}</div>
                  <div className="text-xs text-slate-400">{u.email}</div>
                  <div className="text-xs text-slate-500 mt-1 flex gap-3">
                    <span>Chk: {money(Number(u.checking_balance))}</span>
                    <span>Sav: {money(Number(u.savings_balance))}</span>
                  </div>
                </button>
              ))}
              {!usersQ.isLoading && users.length === 0 && (
                <div className="p-4 text-sm text-slate-400">No users yet.</div>
              )}
            </div>
          </div>
        </aside>

        {/* Detail panel */}
        <section className="col-span-12 lg:col-span-8">
          {!selected ? (
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-10 text-center text-slate-400">
              Select a user to manage their account.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <div className="text-lg font-semibold">{selected.full_name || "—"}</div>
                    <div className="text-xs text-slate-400">{selected.email} · {selected.phone || "no phone"}</div>
                    <div className="text-xs text-slate-500 mt-1">ID: {selected.id}</div>
                  </div>
                  <div className="text-right text-xs">
                    <div>Checking: <span className="text-emerald-400 font-semibold">{money(Number(selected.checking_balance))}</span></div>
                    <div>Savings: <span className="text-emerald-400 font-semibold">{money(Number(selected.savings_balance))}</span></div>
                  </div>
                </div>
                <div className="flex gap-1 mt-4 border-b border-slate-800">
                  {([
                    ["profile", "Profile"],
                    ["balance", "Credit / Debit"],
                    ["txns", "Transactions"],
                    ["random", "Random Txns"],
                  ] as const).map(([k, label]) => (
                    <button key={k} onClick={() => setTab(k)}
                      className={`px-3 py-2 text-sm -mb-px border-b-2 ${tab === k ? "border-red-500 text-white" : "border-transparent text-slate-400 hover:text-slate-200"}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {tab === "profile" && <ProfileEditor user={selected} onSaved={() => qc.invalidateQueries({ queryKey: ["admin-users"] })} />}
              {tab === "balance" && <BalanceEditor user={selected} onSaved={() => { qc.invalidateQueries({ queryKey: ["admin-users"] }); qc.invalidateQueries({ queryKey: ["admin-txns", selected.id] }); }} />}
              {tab === "txns" && <TxnsPanel userId={selected.id} txns={(txnsQ.data?.transactions ?? []) as Txn[]} loading={txnsQ.isLoading} onChange={() => { qc.invalidateQueries({ queryKey: ["admin-txns", selected.id] }); qc.invalidateQueries({ queryKey: ["admin-users"] }); }} />}
              {tab === "random" && <RandomPanel userId={selected.id} onDone={() => { qc.invalidateQueries({ queryKey: ["admin-users"] }); qc.invalidateQueries({ queryKey: ["admin-txns", selected.id] }); }} />}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs uppercase tracking-wide text-slate-400 mb-1">{label}</span>
      {children}
    </label>
  );
}
const inputCls = "w-full px-3 py-2 rounded bg-slate-950 border border-slate-700 text-sm focus:outline-none focus:border-red-500";

function ProfileEditor({ user, onSaved }: { user: Profile; onSaved: () => void }) {
  const save = useServerFn(updateProfile);
  const [form, setForm] = useState(user);
  useEffect(() => setForm(user), [user]);
  const m = useMutation({
    mutationFn: () => save({ data: {
      id: form.id,
      full_name: form.full_name,
      email: form.email,
      phone: form.phone,
      account_last4: form.account_last4,
      transfer_pin: form.transfer_pin,
      otp_code: form.otp_code,
      checking_balance: Number(form.checking_balance),
      savings_balance: Number(form.savings_balance),
      account_locked: !!form.account_locked,
      transfer_disabled: !!form.transfer_disabled,
    } }),
    onSuccess: onSaved,
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 grid grid-cols-2 gap-4">
      <Field label="Full name"><input className={inputCls} value={form.full_name ?? ""} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></Field>
      <Field label="Email"><input className={inputCls} value={form.email ?? ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
      <Field label="Phone"><input className={inputCls} value={form.phone ?? ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
      <Field label="Account last 4"><input className={inputCls} value={form.account_last4} onChange={(e) => setForm({ ...form, account_last4: e.target.value })} /></Field>
      <Field label="Transfer PIN"><input className={inputCls} value={form.transfer_pin} onChange={(e) => setForm({ ...form, transfer_pin: e.target.value })} /></Field>
      <Field label="OTP code"><input className={inputCls} value={form.otp_code ?? ""} onChange={(e) => setForm({ ...form, otp_code: e.target.value })} /></Field>
      <Field label="Checking balance"><input type="number" step="0.01" className={inputCls} value={form.checking_balance} onChange={(e) => setForm({ ...form, checking_balance: Number(e.target.value) })} /></Field>
      <Field label="Savings balance"><input type="number" step="0.01" className={inputCls} value={form.savings_balance} onChange={(e) => setForm({ ...form, savings_balance: Number(e.target.value) })} /></Field>

      <div className="col-span-2 grid grid-cols-2 gap-4 pt-2 border-t border-slate-800">
        <label className="flex items-start gap-3 p-3 rounded bg-slate-950 border border-slate-700 cursor-pointer">
          <input type="checkbox" className="mt-1 w-4 h-4 accent-red-600"
            checked={!!form.account_locked}
            onChange={(e) => setForm({ ...form, account_locked: e.target.checked })} />
          <span>
            <span className="block text-sm font-semibold">Auto-logout / Lock account</span>
            <span className="block text-xs text-slate-400 mt-1">
              When on, the user is signed out 15s after reaching the dashboard and shown a security-lock message.
            </span>
          </span>
        </label>
        <label className="flex items-start gap-3 p-3 rounded bg-slate-950 border border-slate-700 cursor-pointer">
          <input type="checkbox" className="mt-1 w-4 h-4 accent-red-600"
            checked={!!form.transfer_disabled}
            onChange={(e) => setForm({ ...form, transfer_disabled: e.target.checked })} />
          <span>
            <span className="block text-sm font-semibold">Disable transfers</span>
            <span className="block text-xs text-slate-400 mt-1">
              User can still open the transfer page and fill out the form. After entering the correct PIN, the transfer is rejected.
            </span>
          </span>
        </label>
      </div>

      <div className="col-span-2 flex items-center gap-3">
        <button onClick={() => m.mutate()} disabled={m.isPending} className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded text-sm font-semibold disabled:opacity-50">
          {m.isPending ? "Saving…" : "Save changes"}
        </button>
        {m.isSuccess && <span className="text-xs text-emerald-400">Saved</span>}
        {m.error && <span className="text-xs text-red-400">{(m.error as Error).message}</span>}
      </div>
    </div>
  );
}

function BalanceEditor({ user, onSaved }: { user: Profile; onSaved: () => void }) {
  const adjust = useServerFn(adjustBalance);
  const [account, setAccount] = useState<"checking" | "savings">("checking");
  const [mode, setMode] = useState<"credit" | "debit">("credit");
  const [amount, setAmount] = useState("100");
  const [description, setDescription] = useState("Account adjustment");
  const [memo, setMemo] = useState("");
  const m = useMutation({
    mutationFn: () => adjust({ data: {
      user_id: user.id, account,
      amount: (mode === "credit" ? 1 : -1) * Math.abs(Number(amount)),
      description, memo: memo || undefined,
    } }),
    onSuccess: onSaved,
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Account">
          <select className={inputCls} value={account} onChange={(e) => setAccount(e.target.value as any)}>
            <option value="checking">Checking</option><option value="savings">Savings</option>
          </select>
        </Field>
        <Field label="Action">
          <select className={inputCls} value={mode} onChange={(e) => setMode(e.target.value as any)}>
            <option value="credit">Credit (+)</option><option value="debit">Debit (−)</option>
          </select>
        </Field>
        <Field label="Amount (USD)"><input type="number" step="0.01" className={inputCls} value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
        <Field label="Description"><input className={inputCls} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
        <Field label="Memo (optional)"><input className={inputCls} value={memo} onChange={(e) => setMemo(e.target.value)} /></Field>
      </div>
      <button onClick={() => m.mutate()} disabled={m.isPending} className={`px-4 py-2 rounded text-sm font-semibold disabled:opacity-50 ${mode === "credit" ? "bg-emerald-600 hover:bg-emerald-500" : "bg-amber-600 hover:bg-amber-500"}`}>
        {m.isPending ? "Processing…" : mode === "credit" ? `Credit ${money(Number(amount) || 0)}` : `Debit ${money(Number(amount) || 0)}`}
      </button>
      {m.isSuccess && <span className="ml-3 text-xs text-emerald-400">New balance: {money(m.data!.new_balance)}</span>}
      {m.error && <span className="ml-3 text-xs text-red-400">{(m.error as Error).message}</span>}
    </div>
  );
}

function TxnsPanel({ userId, txns, loading, onChange }: { userId: string; txns: Txn[]; loading: boolean; onChange: () => void }) {
  const upd = useServerFn(updateTransaction);
  const del = useServerFn(deleteTransaction);
  const status = useServerFn(updateTransferStatus);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<Txn>>({});

  if (loading) return <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 text-sm text-slate-400">Loading transactions…</div>;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 text-sm font-semibold flex justify-between">
        <span>Transactions ({txns.length})</span>
        <span className="text-xs text-slate-500">User: {userId.slice(0, 8)}…</span>
      </div>
      <div className="max-h-[60vh] overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-950 text-xs text-slate-400">
            <tr>
              <th className="text-left p-2">Date</th><th className="text-left p-2">Description</th>
              <th className="text-left p-2">Account</th><th className="text-right p-2">Amount</th>
              <th className="text-left p-2">Status</th><th className="p-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {txns.map((t) => {
              const isEditing = editing === t.id;
              return (
                <tr key={t.id} className="hover:bg-slate-800/40">
                  <td className="p-2 text-xs">
                    {isEditing
                      ? <input type="datetime-local" className={inputCls} defaultValue={new Date(t.created_at).toISOString().slice(0, 16)} onChange={(e) => setDraft({ ...draft, created_at: new Date(e.target.value).toISOString() })} />
                      : new Date(t.created_at).toLocaleString()}
                  </td>
                  <td className="p-2">
                    {isEditing
                      ? <input className={inputCls} defaultValue={t.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
                      : t.description}
                  </td>
                  <td className="p-2 text-xs uppercase">
                    {isEditing
                      ? <select className={inputCls} defaultValue={t.account} onChange={(e) => setDraft({ ...draft, account: e.target.value as any })}>
                          <option value="checking">checking</option><option value="savings">savings</option>
                        </select>
                      : t.account}
                  </td>
                  <td className={`p-2 text-right font-mono ${Number(t.amount) < 0 ? "text-red-400" : "text-emerald-400"}`}>
                    {isEditing
                      ? <input type="number" step="0.01" className={inputCls + " text-right"} defaultValue={t.amount} onChange={(e) => setDraft({ ...draft, amount: Number(e.target.value) })} />
                      : money(Number(t.amount))}
                  </td>
                  <td className="p-2 text-xs">
                    <select
                      defaultValue={t.status}
                      onChange={async (e) => { await status({ data: { id: t.id, status: e.target.value as any } }); onChange(); }}
                      className="bg-slate-950 border border-slate-700 rounded px-2 py-1"
                    >
                      <option value="pending">pending</option>
                      <option value="completed">completed</option>
                      <option value="on_hold">on_hold</option>
                      <option value="failed">failed</option>
                      <option value="reversed">reversed</option>
                    </select>
                  </td>
                  <td className="p-2 text-right whitespace-nowrap">
                    {isEditing ? (
                      <>
                        <button onClick={async () => { await upd({ data: { id: t.id, ...draft } as any }); setEditing(null); setDraft({}); onChange(); }}
                          className="text-xs px-2 py-1 bg-emerald-600 hover:bg-emerald-500 rounded mr-1">Save</button>
                        <button onClick={() => { setEditing(null); setDraft({}); }} className="text-xs px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded">Cancel</button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => { setEditing(t.id); setDraft({}); }} className="text-xs px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded mr-1">Edit</button>
                        <button onClick={async () => { if (confirm("Delete this transaction?")) { await del({ data: { id: t.id } }); onChange(); } }}
                          className="text-xs px-2 py-1 bg-red-600 hover:bg-red-500 rounded">Delete</button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
            {txns.length === 0 && <tr><td colSpan={6} className="p-5 text-center text-slate-500 text-sm">No transactions.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RandomPanel({ userId, onDone }: { userId: string; onDone: () => void }) {
  const gen = useServerFn(generateRandomTransactions);
  const [count, setCount] = useState(10);
  const m = useMutation({
    mutationFn: () => gen({ data: { user_id: userId, count } }),
    onSuccess: onDone,
  });
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-4">
      <p className="text-sm text-slate-400">Generates realistic random transactions (purchases, deposits, ATM, etc.) over the last 30 days and updates the user's balances accordingly.</p>
      <Field label="How many?">
        <input type="number" min={1} max={50} className={inputCls} value={count} onChange={(e) => setCount(Number(e.target.value))} />
      </Field>
      <button onClick={() => m.mutate()} disabled={m.isPending} className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded text-sm font-semibold disabled:opacity-50">
        {m.isPending ? "Generating…" : `Generate ${count} transactions`}
      </button>
      {m.isSuccess && <span className="ml-3 text-xs text-emerald-400">Inserted {m.data!.inserted} transactions</span>}
      {m.error && <span className="ml-3 text-xs text-red-400">{(m.error as Error).message}</span>}
    </div>
  );
}
