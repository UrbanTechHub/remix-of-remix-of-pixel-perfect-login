import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useProfile, useTransactions, formatCurrency, type Transaction } from "@/lib/bankStore";
import { getAdminSession } from "@/lib/admin-auth.functions";

const BOA_FLAG_URL = "https://i.ibb.co/TB0gBtnp/bank-of-america-stylized-flag-logo-lb5dzy95a8p4pdhv.jpg";

const BoaText = ({ className = "" }: { className?: string }) => (
  <span
    className={`text-[#012169] font-bold tracking-tight ${className}`}
    style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
  >
    Bank of America <span className="text-[#a51c30]">{"\u2741"}</span>
  </span>
);
const BoaFlag = ({ className = "h-5 w-auto" }: { className?: string }) => (
  <img src={BOA_FLAG_URL} alt="Bank of America" className={className} />
);


export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Bank of America | Accounts Dashboard" },
      { name: "description", content: "View your Bank of America account balances and activity." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const navigate = useNavigate();
  const checkAdmin = useServerFn(getAdminSession);
  const { profile, loading } = useProfile();
  const { transactions, loading: txLoading } = useTransactions();
  const [tab, setTab] = useState<"accounts" | "dashboard">("accounts");
  const [bankingOpen, setBankingOpen] = useState(true);
  const [cardsOpen, setCardsOpen] = useState(true);

  const last4 = profile?.account_last4 ?? "----";
  const displayName = profile?.full_name?.trim() || profile?.email || "Account holder";
  const initials = displayName
    .split(/\s+/).map((s) => s[0]).filter(Boolean).slice(0, 2).join("").toUpperCase() || "U";

  useEffect(() => {
    if (sessionStorage.getItem("boa_pending_otp") === "1") {
      navigate({ to: "/otp" });
    }
  }, [navigate]);

  // Admins are not allowed on the user dashboard — bounce to /admin
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const adminRole = await checkAdmin().then((session) => session.isAdmin).catch(() => false);
      if (!cancelled && adminRole) navigate({ to: "/admin" });
    })();
    return () => { cancelled = true; };
  }, [checkAdmin, navigate]);

  const [lockSeconds, setLockSeconds] = useState(15);
  useEffect(() => {
    if (!profile?.account_locked) return;
    setLockSeconds(15);
    const interval = setInterval(() => setLockSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    const timeout = setTimeout(async () => {
      sessionStorage.removeItem("boa_pending_otp");
      await supabase.auth.signOut();
      navigate({ to: "/" });
    }, 15000);
    return () => { clearInterval(interval); clearTimeout(timeout); };
  }, [profile?.account_locked, navigate]);

  async function signOut() {
    sessionStorage.removeItem("boa_pending_otp");
    await supabase.auth.signOut();
    navigate({ to: "/" });
  }

  return (
    <div
      className="min-h-screen bg-[#f2f2f2] text-[#222] flex flex-col"
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      {profile?.account_locked && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-6">
          <div className="bg-white max-w-md w-full rounded-md shadow-xl p-6 text-center">
            <div className="mb-4"><BoaText className="text-xl" /></div>
            <div className="mx-auto w-12 h-12 rounded-full bg-[#a51c30] text-white flex items-center justify-center text-2xl mb-3">!</div>
            <h2 className="font-bold text-[18px] text-[#a51c30] mb-2">Account Locked</h2>
            <p className="text-[14px] text-[#333] mb-4">
              Account has been locked for security reasons. Please contact the bank for assistance.
            </p>
            <p className="text-[12px] text-[#666]">Signing you out in {lockSeconds}s…</p>
          </div>
        </div>
      )}
      <header className="bg-white border-b border-[#e5e5e5]">
        <div className="max-w-[720px] mx-auto px-4 pt-3 pb-2">
          <div className="flex items-start justify-between">
            <button onClick={() => navigate({ to: "/menu" })} className="flex flex-col items-center text-[#012169]" aria-label="Menu">
              <MenuIcon />
              <span className="text-[11px] mt-1">Menu</span>
            </button>
            <div className="flex items-start gap-5 text-[#012169]">
              <button onClick={() => navigate({ to: "/inbox" })} className="flex flex-col items-center text-[#012169]">
                <InboxIcon />
                <span className="text-[11px] mt-1">Inbox</span>
              </button>
              <button onClick={() => navigate({ to: "/products" })} className="flex flex-col items-center text-[#012169]">
                <ProductsIcon />
                <span className="text-[11px] mt-1">Products</span>
              </button>
              <button onClick={signOut} className="flex flex-col items-center text-[#012169]">
                <LogoutIcon />
                <span className="text-[11px] mt-1">Log out</span>
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 text-center text-[15px]">
            <button
              onClick={() => setTab("accounts")}
              className={`pb-2 ${tab === "accounts" ? "text-[#a51c30] border-b-[3px] border-[#a51c30] font-semibold" : "text-[#666] border-b border-[#e5e5e5]"}`}
            >
              Accounts
            </button>
            <button
              onClick={() => setTab("dashboard")}
              className={`pb-2 ${tab === "dashboard" ? "text-[#a51c30] border-b-[3px] border-[#a51c30] font-semibold" : "text-[#666] border-b border-[#e5e5e5]"}`}
            >
              Dashboard
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-24">
        <div className="max-w-[720px] mx-auto px-4 pt-4 space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2 bg-white border border-[#d8d8d8] rounded-full px-3 py-2">
              <SearchIcon />
              <input
                className="flex-1 bg-transparent outline-none text-[14px]"
                placeholder="How can we help?"
              />
            </div>
            <div className="relative shrink-0">
              <div className="w-9 h-9 rounded-full bg-[#a51c30] text-white flex items-center justify-center text-[13px] font-semibold">
                {initials}
              </div>
              <span className="absolute -top-1 -right-1 bg-[#0073cf] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-sm">
                4
              </span>
            </div>
          </div>

          <section className="bg-white rounded-md shadow-sm">
            <div className="px-4 py-3 flex items-center justify-between border-b border-[#eee] gap-3">
              <div className="font-bold text-[16px] truncate min-w-0">{displayName}</div>
              <Chevron />
            </div>
            <div className="px-4 py-3 text-[13px] text-[#555]">
              <p>
                You've been enjoying Preferred Rewards for Business.{" "}
                <a href="#" className="text-[#0073cf] underline">My Summary</a>
              </p>
            </div>
          </section>

          <section className="bg-white rounded-md shadow-sm overflow-hidden">
            <div className="h-[6px] flex">
              <span className="flex-1 bg-[#a51c30]" />
              <span className="flex-1 bg-[#012169]" />
            </div>
            <button
              onClick={() => setBankingOpen((o) => !o)}
              className="w-full px-4 py-3 flex items-center justify-between"
            >
              <span className="font-bold text-[16px]">Banking</span>
              <Caret open={bankingOpen} />
            </button>
            {bankingOpen && (
              <div className="px-4 pb-3">
                <div className="flex items-center justify-between text-[12px] text-[#666] uppercase tracking-wide pb-2 border-b border-[#eee]">
                  <BoaFlag />
                  <span />
                </div>

                <AccountRow
                  label="Business Adv"
                  sub={`Checking - ${last4}`}
                  amount={loading ? "—" : formatCurrency(profile?.checking_balance ?? 0)}
                  onClick={() => navigate({ to: "/account/$id", params: { id: "checking" } })}
                />
                <AccountRow
                  label="Business Adv"
                  sub="Savings - 0193"
                  amount={loading ? "—" : formatCurrency(profile?.savings_balance ?? 0)}
                  last
                  onClick={() => navigate({ to: "/account/$id", params: { id: "savings" } })}
                />
              </div>
            )}
          </section>

          <section className="bg-white rounded-md shadow-sm overflow-hidden">
            <div className="h-[6px] flex">
              <span className="flex-1 bg-[#a51c30]" />
              <span className="flex-1 bg-[#012169]" />
            </div>
            <button
              onClick={() => setCardsOpen((o) => !o)}
              className="w-full px-4 py-3 flex items-center justify-between"
            >
              <span className="font-bold text-[16px]">Credit Cards</span>
              <Caret open={cardsOpen} />
            </button>
            {cardsOpen && (
              <div className="px-4 pb-3">
                <div className="flex items-center justify-between text-[12px] text-[#666] uppercase tracking-wide pb-2 border-b border-[#eee]">
                  <BoaFlag />
                  <span />
                </div>
                <AccountRow
                  label="CORP Account -"
                  sub="Business Advantage Cash Rewards - 9832"
                  amount={formatCurrency(982.53)}
                  last
                />
              </div>
            )}
          </section>

          <section className="bg-white rounded-md shadow-sm overflow-hidden">
            <div className="h-[6px] flex">
              <span className="flex-1 bg-[#a51c30]" />
              <span className="flex-1 bg-[#012169]" />
            </div>
            <div className="px-4 py-3 border-b border-[#eee] flex items-center justify-between">
              <span className="font-bold text-[16px]">Recent Transactions</span>
              <span className="text-[12px] text-[#666]">{transactions.length} total</span>
            </div>
            {txLoading && <div className="px-4 py-6 text-[13px] text-[#666]">Loading…</div>}
            {!txLoading && transactions.length === 0 && (
              <div className="px-4 py-6 text-[13px] text-[#666]">No transactions yet.</div>
            )}
            {transactions.slice(0, 8).map((t: Transaction) => {
              const credit = t.amount >= 0;
              return (
                <button
                  key={t.id}
                  onClick={() => navigate({ to: "/account/$id", params: { id: t.account } })}
                  className="w-full text-left px-4 py-3 border-b border-[#eee] last:border-b-0 flex items-start justify-between gap-3 hover:bg-[#f8f8f8]"
                >
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold leading-tight truncate">{t.description}</div>
                    <div className="text-[12px] text-[#666] leading-tight mt-0.5">
                      {new Date(t.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      {" • "}{t.account === "checking" ? "Checking" : "Savings"}
                      {t.type ? ` • ${t.type}` : ""}
                    </div>
                  </div>
                  <div className={`text-[15px] font-semibold shrink-0 ${credit ? "text-[#0a7a2f]" : "text-[#222]"}`}>
                    {credit ? "+" : "-"}{formatCurrency(Math.abs(t.amount))}
                  </div>
                </button>
              );
            })}
          </section>
        </div>
      </main>

      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-[#e5e5e5]">
        <div className="max-w-[720px] mx-auto grid grid-cols-4 text-[11px]">
          <BottomItem active icon={<DollarIcon />} label="Accounts" />
          <BottomItem
            icon={<TransferIcon />}
            label="Pay & Transfer"
            onClick={() => navigate({ to: "/transfer" })}
          />
          <BottomItem
            icon={<DepositIcon />}
            label="Deposit Checks"
            onClick={() => navigate({ to: "/deposit-checks" })}
          />
          <BottomItem
            icon={<ServicesIcon />}
            label="Services"
            onClick={() => navigate({ to: "/services" })}
          />
        </div>
      </nav>
    </div>
  );
}

function AccountRow({ label, sub, amount, last, onClick }: { label: string; sub: string; amount: string; last?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left flex items-center justify-between py-3 ${last ? "" : "border-b border-[#eee]"}`}
    >
      <div className="min-w-0">
        <div className="text-[14px] font-semibold leading-tight">{label}</div>
        <div className="text-[13px] text-[#555] leading-tight">{sub}</div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <div className="text-[15px] font-semibold">{amount}</div>
        <Chevron />
      </div>
    </button>
  );
}

function TopIcon({ icon, label, badge }: { icon: React.ReactNode; label: string; badge?: number }) {
  return (
    <button className="flex flex-col items-center text-[#012169]">
      <div className="relative">
        {icon}
        {badge !== undefined && (
          <span className="absolute -top-1 -right-2 bg-[#0073cf] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-sm">
            {badge}
          </span>
        )}
      </div>
      <span className="text-[11px] mt-1">{label}</span>
    </button>
  );
}

function BottomItem({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 py-2 ${active ? "text-[#012169]" : "text-[#666]"}`}
    >
      {icon}
      <span className="text-[11px]">{label}</span>
    </button>
  );
}

function Chevron() {
  return (
    <svg width="10" height="14" viewBox="0 0 10 14" fill="none" stroke="#999" strokeWidth="2">
      <path d="M2 2l5 5-5 5" />
    </svg>
  );
}
function Caret({ open }: { open: boolean }) {
  return (
    <svg width="14" height="10" viewBox="0 0 14 10" fill="none" stroke="#012169" strokeWidth="2" className={`transition-transform ${open ? "" : "rotate-180"}`}>
      <path d="M1 8l6-6 6 6" />
    </svg>
  );
}
function MenuIcon() {
  return <svg width="22" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>;
}
function SearchIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>;
}
function InboxIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>;
}
function ProductsIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a4 4 0 0 1 8 0v2"/></svg>;
}
function LogoutIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>;
}
function DollarIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M15 9a3 3 0 0 0-3-2c-1.7 0-3 1-3 2.5S10 12 12 12s3 1 3 2.5S13.7 17 12 17a3 3 0 0 1-3-2M12 6v2M12 16v2"/></svg>;
}
function TransferIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M8 10h8l-2-2M16 14H8l2 2"/></svg>;
}
function DepositIcon() {
  return <svg width="24" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="6" width="20" height="12" rx="1"/><path d="M6 10h6M6 14h4M16 10v4"/></svg>;
}
function ServicesIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l1-4h16l1 4M3 9v11h18V9M3 9h18M9 13h6"/></svg>;
}
