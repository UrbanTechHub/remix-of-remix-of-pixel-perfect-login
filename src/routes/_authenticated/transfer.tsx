import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useProfile, createTransfer, formatCurrency } from "@/lib/bankStore";

export const Route = createFileRoute("/_authenticated/transfer")({
  head: () => ({
    meta: [
      { title: "Bank of America | Pay & Transfer" },
      { name: "description", content: "Send a domestic, international, or wire transfer." },
    ],
  }),
  component: TransferPage,
});

type TransferType = "domestic" | "international" | "wire";
type AccountKind = "checking" | "savings";

function TransferPage() {
  const navigate = useNavigate();
  const { profile } = useProfile();

  const [type, setType] = useState<TransferType>("domestic");
  const [account, setAccount] = useState<AccountKind>("checking");
  const [amount, setAmount] = useState("");
  const [form, setForm] = useState<Record<string, string>>({});
  const [pin, setPin] = useState("");
  const [step, setStep] = useState<"form" | "review" | "pin" | "success">("form");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [lastTx, setLastTx] = useState<{ amount: number; description: string } | null>(null);

  const balance = account === "checking" ? profile?.checking_balance ?? 0 : profile?.savings_balance ?? 0;
  const amt = parseFloat(amount) || 0;

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  function validateForm(): string | null {
    if (!profile) return "Loading profile…";
    if (amt <= 0) return "Enter a valid amount";
    if (amt > balance) return "Insufficient funds";
    const required = REQUIRED[type];
    for (const f of required) {
      if (!form[f.key] || form[f.key].trim() === "") return `${f.label} is required`;
    }
    return null;
  }

  function submitForm(e: React.FormEvent) {
    e.preventDefault();
    const err = validateForm();
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setStep("review");
  }

  async function submitPin(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const description =
      type === "domestic"
        ? `Transfer to ${form.recipientName} (${form.bankName})`
        : type === "international"
        ? `Intl transfer to ${form.recipientName} - ${form.country}`
        : `Wire to ${form.recipientName}`;
    try {
      await createTransfer({
        account,
        amount: amt,
        description,
        memo: form.memo,
        type:
          type === "domestic"
            ? "Domestic Transfer"
            : type === "international"
            ? "International Transfer"
            : "Wire Transfer",
        pin,
      });
      setLastTx({ amount: amt, description });
      setStep("success");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Transfer failed";
      setError(msg.includes("Incorrect transfer PIN") ? "Incorrect transfer PIN" : msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="min-h-screen bg-[#f2f2f2] text-[#222] flex flex-col"
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      <header className="bg-white border-b border-[#e5e5e5]">
        <div className="max-w-[720px] mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => (step === "form" ? navigate({ to: "/dashboard" }) : setStep("form"))}
            className="text-[#012169] flex items-center gap-1 text-[14px]"
          >
            <svg width="10" height="14" viewBox="0 0 10 14" fill="none" stroke="#012169" strokeWidth="2">
              <path d="M8 2l-5 5 5 5" />
            </svg>
            Back
          </button>
          <div className="font-bold text-[15px] text-[#012169]">Pay & Transfer</div>
          <div className="w-12" />
        </div>
      </header>

      <main className="flex-1 pb-10">
        <div className="max-w-[720px] mx-auto px-4 pt-4 space-y-3">
          {step === "form" && (
            <>
              <div className="bg-white rounded-md shadow-sm overflow-hidden">
                <div className="h-[6px] flex">
                  <span className="flex-1 bg-[#a51c30]" />
                  <span className="flex-1 bg-[#012169]" />
                </div>
                <div className="grid grid-cols-3 text-[13px] text-center">
                  {(
                    [
                      { id: "domestic", label: "Domestic" },
                      { id: "international", label: "International" },
                      { id: "wire", label: "Wire" },
                    ] as { id: TransferType; label: string }[]
                  ).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setType(t.id);
                        setForm({});
                        setError(null);
                      }}
                      className={`py-3 ${type === t.id ? "text-[#a51c30] border-b-[3px] border-[#a51c30] font-semibold" : "text-[#666] border-b border-[#e5e5e5]"}`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={submitForm} className="bg-white rounded-md shadow-sm p-4 space-y-3">
                <Field label="From account">
                  <select
                    value={account}
                    onChange={(e) => setAccount(e.target.value as AccountKind)}
                    className="w-full border border-[#d8d8d8] rounded px-3 py-2 text-[14px] bg-white"
                  >
                    <option value="checking">
                      Business Adv Checking - {profile?.account_last4 ?? "----"} — {formatCurrency(profile?.checking_balance ?? 0)}
                    </option>
                    <option value="savings">
                      Business Adv Savings - 0193 — {formatCurrency(profile?.savings_balance ?? 0)}
                    </option>
                  </select>
                </Field>

                <Field label="Amount (USD)">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full border border-[#d8d8d8] rounded px-3 py-2 text-[14px]"
                  />
                </Field>

                {REQUIRED[type].map((f) => (
                  <Field key={f.key} label={f.label}>
                    {f.options ? (
                      <select
                        value={form[f.key] ?? ""}
                        onChange={(e) => set(f.key, e.target.value)}
                        className="w-full border border-[#d8d8d8] rounded px-3 py-2 text-[14px] bg-white"
                      >
                        <option value="">Select…</option>
                        {f.options.map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={f.type ?? "text"}
                        value={form[f.key] ?? ""}
                        onChange={(e) => set(f.key, e.target.value)}
                        placeholder={f.placeholder}
                        className="w-full border border-[#d8d8d8] rounded px-3 py-2 text-[14px]"
                      />
                    )}
                  </Field>
                ))}

                <Field label="Memo / Description (optional)">
                  <input
                    type="text"
                    value={form.memo ?? ""}
                    onChange={(e) => set("memo", e.target.value)}
                    className="w-full border border-[#d8d8d8] rounded px-3 py-2 text-[14px]"
                  />
                </Field>

                {error && <div className="text-[13px] text-[#a51c30]">{error}</div>}

                <button
                  type="submit"
                  className="w-full bg-[#012169] text-white font-semibold text-[15px] py-3 rounded-full"
                >
                  Review Transfer
                </button>
              </form>
            </>
          )}

          {step === "review" && profile && (
            <div className="bg-white rounded-md shadow-sm p-4 space-y-2">
              <div className="font-bold text-[16px] mb-2">Review Transfer</div>
              <Row k="Type" v={LABELS[type]} />
              <Row k="From" v={account === "checking" ? `Business Adv Checking - ${profile.account_last4}` : "Business Adv Savings - 0193"} />
              <Row k="Amount" v={formatCurrency(amt)} />
              {REQUIRED[type].map((f) => (
                <Row key={f.key} k={f.label} v={form[f.key] ?? "—"} />
              ))}
              {form.memo && <Row k="Memo" v={form.memo} />}
              <div className="pt-3 flex gap-2">
                <button
                  onClick={() => setStep("form")}
                  className="flex-1 border border-[#012169] text-[#012169] font-semibold py-3 rounded-full"
                >
                  Edit
                </button>
                <button
                  onClick={() => setStep("pin")}
                  className="flex-1 bg-[#012169] text-white font-semibold py-3 rounded-full"
                >
                  Confirm
                </button>
              </div>
            </div>
          )}

          {step === "pin" && (
            <form onSubmit={submitPin} className="bg-white rounded-md shadow-sm p-4 space-y-3">
              <div className="font-bold text-[16px]">Enter Transfer PIN</div>
              <p className="text-[13px] text-[#555]">For your security, enter your transfer PIN to authorize this transaction.</p>
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={8}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                className="w-full border border-[#d8d8d8] rounded px-3 py-3 text-center text-[20px] tracking-[0.5em]"
              />
              {error && <div className="text-[13px] text-[#a51c30]">{error}</div>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#012169] text-white font-semibold text-[15px] py-3 rounded-full disabled:opacity-60"
              >
                {submitting ? "Authorizing…" : "Authorize"}
              </button>
            </form>
          )}

          {step === "success" && lastTx && (
            <div className="bg-white rounded-md shadow-sm p-6 text-center space-y-3">
              <div className="mx-auto w-14 h-14 rounded-full bg-[#0a7a2f] text-white flex items-center justify-center text-[28px]">✓</div>
              <div className="font-bold text-[18px]">Transfer Sent</div>
              <div className="text-[14px] text-[#555]">{lastTx.description}</div>
              <div className="text-[22px] font-semibold">{formatCurrency(lastTx.amount)}</div>
              <button
                onClick={() => navigate({ to: "/dashboard" })}
                className="w-full bg-[#012169] text-white font-semibold text-[15px] py-3 rounded-full"
              >
                Back to Accounts
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[12px] text-[#555] font-semibold uppercase tracking-wide mb-1">{label}</span>
      {children}
    </label>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between items-start py-1 border-b border-[#eee] last:border-b-0 text-[14px]">
      <span className="text-[#555]">{k}</span>
      <span className="font-semibold text-right ml-3 break-all">{v}</span>
    </div>
  );
}

const LABELS: Record<TransferType, string> = {
  domestic: "Domestic Transfer (ACH)",
  international: "International Transfer (SWIFT)",
  wire: "Wire Transfer",
};

type FieldDef = {
  key: string;
  label: string;
  type?: string;
  placeholder?: string;
  options?: string[];
};

const REQUIRED: Record<TransferType, FieldDef[]> = {
  domestic: [
    { key: "recipientName", label: "Recipient Full Name" },
    { key: "recipientAccount", label: "Recipient Account Number" },
    { key: "routingNumber", label: "Routing Number (ABA)" },
    { key: "bankName", label: "Bank Name", placeholder: "e.g. Chase Bank" },
    { key: "accountType", label: "Account Type", options: ["Checking", "Savings"] },
    { key: "transferSpeed", label: "Transfer Speed", options: ["Standard (ACH)", "Same-day"] },
    { key: "transferDate", label: "Transfer Date", type: "date" },
  ],
  international: [
    { key: "recipientName", label: "Recipient Full Name" },
    { key: "recipientAddress", label: "Recipient Address" },
    { key: "recipientAccount", label: "Recipient Account Number / IBAN" },
    { key: "bankName", label: "Recipient Bank Name" },
    { key: "bankAddress", label: "Bank Address" },
    { key: "swift", label: "SWIFT / BIC Code" },
    { key: "country", label: "Country of Destination" },
    { key: "currency", label: "Currency", options: ["USD", "EUR", "GBP", "JPY", "CAD", "AUD", "CHF"] },
    { key: "purpose", label: "Purpose of Transfer" },
    { key: "fees", label: "Who Pays Fees", options: ["OUR (you pay all)", "SHA (shared)", "BEN (recipient pays)"] },
    { key: "transferDate", label: "Transfer Date", type: "date" },
  ],
  wire: [
    { key: "recipientName", label: "Recipient Full Name" },
    { key: "recipientAddress", label: "Recipient Address" },
    { key: "recipientAccount", label: "Recipient Account Number / IBAN" },
    { key: "bankName", label: "Recipient Bank Name" },
    { key: "bankAddress", label: "Bank Address" },
    { key: "routingOrSwift", label: "Routing Number (Domestic) or SWIFT/BIC (Intl)" },
    { key: "currency", label: "Currency", options: ["USD", "EUR", "GBP", "JPY", "CAD", "AUD", "CHF"] },
    { key: "transferDate", label: "Transfer Date", type: "date" },
    { key: "reference", label: "Memo / Reference" },
  ],
};
