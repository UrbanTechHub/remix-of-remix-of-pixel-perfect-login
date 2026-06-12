import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bank of America | Online Banking | Sign In | Online ID" },
      {
        name: "description",
        content:
          "Sign in to your Bank of America online banking account to manage checking, savings, credit cards, and more.",
      },
      { property: "og:title", content: "Bank of America | Online Banking | Sign In" },
      {
        property: "og:description",
        content: "Sign in to your Bank of America online banking account.",
      },
    ],
  }),
  component: LoginPage,
});

const personalNav = [
  "Personal",
  "Small Business",
  "Wealth Management",
  "Businesses & Institutions",
  "Security",
  "About Us",
];

const productNav = [
  "Checking",
  "Savings & CDs",
  "Credit Cards",
  "Home Loans",
  "Auto Loans",
  "Investing",
  "Better Money Habits\u00AE",
];

function LoginPage() {
  const navigate = useNavigate();
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [saveId, setSaveId] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div
      className="min-h-screen bg-white text-[#333]"
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      {/* Top utility bar - hidden on small screens */}
      <div className="hidden lg:block bg-[#f1f1f1] border-b border-[#e0e0e0]">
        <div className="max-w-[1180px] mx-auto px-4 flex items-center justify-between text-[12px] py-2">
          <nav className="flex items-center gap-6 flex-wrap">
            {personalNav.map((item, i) => (
              <a
                key={item}
                href="#"
                className={`text-[#333] hover:underline whitespace-nowrap ${
                  i === 0 ? "font-semibold border-b-2 border-[#012169] pb-2 -mb-2" : ""
                } ${item === "About Us" ? "flex items-center gap-1" : ""}`}
              >
                {item === "About Us" && (
                  <span className="inline-block mr-1">
                    <Flag />
                  </span>
                )}
                {item}
              </a>
            ))}
          </nav>
          <nav className="flex items-center gap-6">
            <a href="#" className="hover:underline whitespace-nowrap">En español</a>
            <a href="#" className="hover:underline whitespace-nowrap">Contact Us</a>
            <a href="#" className="hover:underline">Help</a>
          </nav>
        </div>
      </div>

      {/* Main header */}
      <header className="max-w-[1180px] mx-auto px-4 pt-4 sm:pt-6">
        <div className="flex items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-2 sm:gap-3 min-w-0">
            <span
              className="text-[#012169] font-bold tracking-tight text-[18px] sm:text-[22px] lg:text-[26px] leading-none truncate"
              style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
            >
              BANK OF AMERICA
            </span>
            <span className="shrink-0">
              <Flag large />
            </span>
          </a>
          <div className="flex items-center gap-3 sm:gap-4 text-[#012169] shrink-0">
            <span
              className="hidden sm:inline italic text-sm"
              style={{ fontFamily: "Georgia, serif" }}
            >
              Bofa
            </span>
            <button aria-label="Search" className="p-1">
              <SearchIcon />
            </button>
            <button
              aria-label="Menu"
              className="lg:hidden p-1"
              onClick={() => setMobileNavOpen((o) => !o)}
            >
              <MenuIcon />
            </button>
          </div>
        </div>

        {/* Product nav - desktop */}
        <nav className="hidden lg:grid mt-6 grid-cols-7 gap-6 border-b border-[#e0e0e0] pb-3">
          {productNav.map((p) => (
            <a
              key={p}
              href="#"
              className="text-[15px] text-[#222] hover:text-[#012169] hover:underline"
            >
              {p}
            </a>
          ))}
        </nav>

        {/* Mobile nav drawer */}
        {mobileNavOpen && (
          <nav className="lg:hidden mt-4 border-t border-b border-[#e0e0e0] py-2 flex flex-col">
            {productNav.map((p) => (
              <a
                key={p}
                href="#"
                className="text-[15px] text-[#222] py-2 border-b border-[#f1f1f1] last:border-b-0"
              >
                {p}
              </a>
            ))}
            <div className="mt-3 pt-3 border-t border-[#e0e0e0] flex flex-col gap-2 text-[13px]">
              {personalNav.map((item) => (
                <a key={item} href="#" className="text-[#333] py-1">
                  {item}
                </a>
              ))}
              <a href="#" className="text-[#333] py-1">En español</a>
              <a href="#" className="text-[#333] py-1">Contact Us</a>
              <a href="#" className="text-[#333] py-1">Help</a>
            </div>
          </nav>
        )}
      </header>

      {/* Body */}
      <main className="max-w-[1180px] mx-auto px-4 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Login column */}
        <aside className="lg:col-span-3 space-y-4">
          <AuthForm
            userId={userId} setUserId={setUserId}
            password={password} setPassword={setPassword}
            saveId={saveId} setSaveId={setSaveId}
            onAuthed={(needsOtp) => navigate({ to: needsOtp ? "/otp" : "/dashboard" })}
          />

          <a
            href="#"
            className="flex items-start gap-2 bg-[#0073cf] text-white px-3 py-3 rounded-sm text-[14px] hover:bg-[#005fa8] transition-colors"
          >
            <span className="shrink-0 mt-0.5"><PinIcon /></span>
            <span>Find your closest financial center or ATM</span>
          </a>
          <a
            href="#"
            className="flex items-center gap-2 bg-[#0073cf] text-white px-3 py-3 rounded-sm text-[14px] hover:bg-[#005fa8] transition-colors"
          >
            <span className="shrink-0"><CalendarIcon /></span>
            <span>Schedule an Appointment</span>
          </a>
        </aside>

        {/* Right content */}
        <section className="lg:col-span-9">
          <h1 className="text-[22px] sm:text-[26px] lg:text-[28px] text-center text-[#222] font-normal mb-6">
            Choose the card that works for you
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {cards.map((c) => (
              <article key={c.name} className="text-center">
                <div className="text-[#e31837] text-[36px] sm:text-[40px] leading-none font-light">
                  {c.bonus}
                </div>
                <div className="text-[#e31837] text-[13px] mt-1">{c.bonusLabel}</div>
                <div className="text-[13px] text-[#333] mt-1">No annual fee.</div>
                <div
                  className={`mt-3 aspect-[1.586/1] max-w-[260px] mx-auto rounded-md ${c.bg} flex items-center justify-center text-white text-[11px] tracking-widest font-semibold`}
                >
                  BANK OF AMERICA
                </div>
                <div className="mt-3 text-[14px] text-[#222]">{c.name}</div>
                <a href="#" className="block text-[13px] text-[#0073cf] hover:underline mt-1 px-2">
                  {c.cta} &gt;
                </a>
              </article>
            ))}
          </div>
        </section>
      </main>

      <div className="h-16" />
    </div>
  );
}

const cards = [
  { name: "Customized Cash Rewards", bonus: "$200", bonusLabel: "online bonus offer", cta: "3% cash back in the category of your choice", bg: "bg-[#a51c30]" },
  { name: "Unlimited Cash Rewards", bonus: "$200", bonusLabel: "online bonus offer", cta: "Unlimited 1.5% cash back on all purchases", bg: "bg-[#9aa0a6]" },
  { name: "Travel Rewards", bonus: "25,000", bonusLabel: "online bonus points offer", cta: "Unlimited 1.5 points for every $1 spent on all purchases", bg: "bg-[#1a3a6c]" },
  { name: "BankAmericard\u00AE", bonus: "0%", bonusLabel: "intro APR offer", cta: "Intro APR offer for 18 billing cycles", bg: "bg-[#c9c9c9]" },
];

function Flag({ large = false }: { large?: boolean }) {
  const w = large ? 46 : 18;
  const h = large ? 14 : 6;
  return (
    <svg width={w} height={h} viewBox="0 0 46 14" aria-hidden>
      <path d="M0 2 L30 0 L46 2 L40 4 L10 4 Z" fill="#012169" />
      <path d="M2 6 L32 4 L44 6 L38 8 L12 8 Z" fill="#e31837" />
      <path d="M4 10 L34 8 L42 10 L36 12 L14 12 Z" fill="#e31837" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2C8 2 5 5 5 9c0 5 7 13 7 13s7-8 7-13c0-4-3-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="3" y="5" width="18" height="16" rx="1" />
      <path d="M3 9h18M8 3v4M16 3v4" />
    </svg>
  );
}

function AuthForm({
  userId, setUserId, password, setPassword, saveId, setSaveId, onAuthed,
}: {
  userId: string; setUserId: (v: string) => void;
  password: string; setPassword: (v: string) => void;
  saveId: boolean; setSaveId: (v: boolean) => void;
  onAuthed: (needsOtp: boolean) => void;
}) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [checkingBalance, setCheckingBalance] = useState("");
  const [savingsBalance, setSavingsBalance] = useState("");
  const [last4, setLast4] = useState("");
  const [pin, setPin] = useState("");
  const [otpEnabled, setOtpEnabled] = useState(true);
  const [otpCode, setOtpCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard" });
    });
  }, [navigate]);

  async function handleSignIn(email: string, pwd: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password: pwd });
    if (error) throw error;
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw new Error("Session not found");
    const { data: prof } = await supabase
      .from("profiles").select("otp_code").eq("id", u.user.id).maybeSingle();
    const needsOtp = !!prof?.otp_code;
    if (needsOtp) sessionStorage.setItem("boa_pending_otp", "1");
    onAuthed(needsOtp);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "signin") {
        await handleSignIn(userId.trim(), password);
      } else {
        if (!fullName.trim()) throw new Error("Full name is required");
        if (!/^\d{4}$/.test(last4)) throw new Error("Account last 4 must be 4 digits");
        if (!/^\d{4,8}$/.test(pin)) throw new Error("Transfer PIN must be 4–8 digits");
        if (otpEnabled && !/^\d{4,8}$/.test(otpCode)) throw new Error("OTP code must be 4–8 digits");
        const chk = parseFloat(checkingBalance);
        const sav = parseFloat(savingsBalance);
        if (Number.isNaN(chk) || chk < 0) throw new Error("Enter a valid checking balance");
        if (Number.isNaN(sav) || sav < 0) throw new Error("Enter a valid savings balance");

        const { error } = await supabase.auth.signUp({
          email: userId.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: {
              full_name: fullName.trim(),
              phone,
              account_last4: last4,
              transfer_pin: pin,
              otp_code: otpEnabled ? otpCode : "",
              checking_balance: chk,
              savings_balance: sav,
            },
          },
        });
        if (error) throw error;
        await handleSignIn(userId.trim(), password);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  const fieldCls =
    "w-full px-3 py-2 text-[14px] text-[#333] bg-white border border-white rounded-sm outline-none focus:ring-2 focus:ring-white/60";

  return (
    <form onSubmit={onSubmit} className="bg-[#e31837] text-white p-4 rounded-sm">
      <div className="flex mb-3 text-[13px]">
        <button
          type="button"
          onClick={() => { setMode("signin"); setError(null); }}
          className={`flex-1 py-1.5 ${mode === "signin" ? "bg-white text-[#e31837] font-semibold" : "border border-white/60"}`}
        >Sign In</button>
        <button
          type="button"
          onClick={() => { setMode("signup"); setError(null); }}
          className={`flex-1 py-1.5 ${mode === "signup" ? "bg-white text-[#e31837] font-semibold" : "border border-white/60"}`}
        >Open Account</button>
      </div>

      <input
        type="email" placeholder="Email" value={userId}
        onChange={(e) => setUserId(e.target.value)} required className={fieldCls}
      />
      <input
        type="password" placeholder="Password" value={password} minLength={6}
        onChange={(e) => setPassword(e.target.value)} required className={`mt-3 ${fieldCls}`}
      />

      {mode === "signup" && (
        <div className="mt-3 space-y-3">
          <input className={fieldCls} placeholder="Full name" value={fullName}
            onChange={(e) => setFullName(e.target.value)} required />
          <input className={fieldCls} placeholder="Phone (+1 555…)" value={phone} type="tel"
            onChange={(e) => setPhone(e.target.value)} required />
          <div className="grid grid-cols-2 gap-2">
            <input className={fieldCls} placeholder="Checking $" type="number" min="0" step="0.01"
              value={checkingBalance} onChange={(e) => setCheckingBalance(e.target.value)} required />
            <input className={fieldCls} placeholder="Savings $" type="number" min="0" step="0.01"
              value={savingsBalance} onChange={(e) => setSavingsBalance(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input className={fieldCls} placeholder="Account last 4" inputMode="numeric" value={last4}
              onChange={(e) => setLast4(e.target.value.replace(/\D/g, "").slice(0, 4))} required />
            <input className={fieldCls} placeholder="Transfer PIN" type="password" inputMode="numeric"
              value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 8))} required />
          </div>
          <label className="flex items-center gap-2 text-[13px] cursor-pointer">
            <input type="checkbox" checked={otpEnabled} onChange={(e) => setOtpEnabled(e.target.checked)} className="w-4 h-4 accent-white" />
            Enable one-time passcode (OTP) at sign-in
          </label>
          {otpEnabled && (
            <input className={fieldCls} placeholder="Set OTP code (4–8 digits)" inputMode="numeric"
              value={otpCode} onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 8))} required />
          )}
        </div>
      )}

      {mode === "signin" && (
        <label className="mt-3 flex items-center gap-2 text-[13px] cursor-pointer select-none">
          <input type="checkbox" checked={saveId}
            onChange={(e) => setSaveId(e.target.checked)} className="w-4 h-4 accent-white bg-white shrink-0" />
          Save User ID
        </label>
      )}

      {error && <div className="mt-3 text-[13px] bg-white text-[#a51c30] rounded px-3 py-2">{error}</div>}

      <button type="submit" disabled={submitting}
        className="mt-3 w-full bg-white text-[#e31837] font-semibold text-[15px] py-2 rounded-full hover:bg-white/95 transition-colors disabled:opacity-70">
        {submitting ? "Please wait…" : mode === "signin" ? "Log In" : "Create Account"}
      </button>
    </form>
  );
}
