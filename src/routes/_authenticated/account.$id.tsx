import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useProfile, useTransactions, formatCurrency, type Transaction } from "@/lib/bankStore";

export const Route = createFileRoute("/_authenticated/account/$id")({
  head: () => ({
    meta: [
      { title: "Bank of America | Account Activity" },
      { name: "description", content: "View account activity and transaction history." },
    ],
  }),
  component: AccountDetail,
});

function AccountDetail() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const account = id === "checking" || id === "savings" ? id : null;
  const { profile, loading } = useProfile();
  const { transactions, loading: txLoading } = useTransactions(account ?? undefined);

  if (!account) {
    return (
      <div className="min-h-screen bg-[#f2f2f2] p-6" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
        <p>Account not found.</p>
        <button className="text-[#0073cf] underline" onClick={() => navigate({ to: "/dashboard" })}>
          Back to dashboard
        </button>
      </div>
    );
  }

  const balance = account === "checking" ? profile?.checking_balance ?? 0 : profile?.savings_balance ?? 0;
  const sub =
    account === "checking" ? `Checking - ${profile?.account_last4 ?? "----"}` : "Savings - 0193";

  return (
    <div
      className="min-h-screen bg-[#f2f2f2] text-[#222] flex flex-col"
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      <header className="bg-white border-b border-[#e5e5e5]">
        <div className="max-w-[720px] mx-auto px-4 py-3 flex items-center gap-3">
          <button onClick={() => navigate({ to: "/dashboard" })} className="text-[#012169] flex items-center gap-1 text-[14px]">
            <svg width="10" height="14" viewBox="0 0 10 14" fill="none" stroke="#012169" strokeWidth="2">
              <path d="M8 2l-5 5 5 5" />
            </svg>
            Accounts
          </button>
        </div>
      </header>

      <main className="flex-1 pb-24">
        <div className="max-w-[720px] mx-auto px-4 pt-4 space-y-3">
          <section className="bg-white rounded-md shadow-sm overflow-hidden">
            <div className="h-[6px] flex">
              <span className="flex-1 bg-[#a51c30]" />
              <span className="flex-1 bg-[#012169]" />
            </div>
            <div className="px-4 py-4">
              <div className="text-[16px] font-bold leading-tight">Business Adv</div>
              <div className="text-[13px] text-[#555]">{sub}</div>
              <div className="mt-3 text-[12px] text-[#666] uppercase tracking-wide">Available balance</div>
              <div className="text-[26px] font-semibold">{loading ? "—" : formatCurrency(balance)}</div>
            </div>
          </section>

          <section className="bg-white rounded-md shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-[#eee] font-bold text-[15px]">Transactions</div>
            {txLoading && <div className="px-4 py-6 text-[13px] text-[#666]">Loading…</div>}
            {!txLoading && transactions.length === 0 && (
              <div className="px-4 py-6 text-[13px] text-[#666]">No transactions yet.</div>
            )}
            {transactions.map((t: Transaction) => {
              const credit = t.amount >= 0;
              return (
                <div key={t.id} className="px-4 py-3 border-b border-[#eee] last:border-b-0 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold leading-tight">{t.description}</div>
                    <div className="text-[12px] text-[#666] leading-tight mt-0.5">
                      {new Date(t.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      {t.type ? ` • ${t.type}` : ""}
                    </div>
                    {t.memo && <div className="text-[12px] text-[#666] italic mt-0.5">{t.memo}</div>}
                  </div>
                  <div className={`text-[15px] font-semibold shrink-0 ${credit ? "text-[#0a7a2f]" : "text-[#222]"}`}>
                    {credit ? "+" : "-"}
                    {formatCurrency(Math.abs(t.amount))}
                  </div>
                </div>
              );
            })}
          </section>

          <button
            onClick={() => navigate({ to: "/transfer" })}
            className="w-full bg-[#012169] text-white font-semibold text-[15px] py-3 rounded-full"
          >
            Pay & Transfer
          </button>
        </div>
      </main>
    </div>
  );
}
