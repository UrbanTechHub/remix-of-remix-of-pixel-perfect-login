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

const topLeftNav = ["Personal", "Wealth Management", "Business", "Corporations & Institutions"];
const topRightNav = ["Security", "About Us"];
const productNav = [
  "Checking",
  "Savings & CDs",
  "Credit Cards",
  "Home Loans",
  "Auto Loans",
  "Merrill Investing",
  "Better Money Habits\u00AE",
];

function LoginPage() {
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [cookieOpen, setCookieOpen] = useState(true);

  return (
    <div
      className="min-h-screen bg-white text-[#333]"
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      {/* FDIC strip */}
      <div className="bg-white border-b border-[#e5e5e5]">
        <div className="max-w-[1280px] mx-auto px-4 py-1.5 flex items-center justify-center gap-2 text-[11px] text-[#555]">
          <span className="italic">Bank of America deposit products:</span>
          <span className="bg-[#012169] text-white font-bold text-[12px] px-1.5 py-0.5 tracking-wider">FDIC</span>
          <span className="hidden sm:inline">FDIC-Insured - Backed by the full faith and credit of the U.S. Government</span>
        </div>
      </div>

      {/* Top utility nav */}
      <div className="bg-white border-b border-[#e5e5e5]">
        <div className="max-w-[1280px] mx-auto px-4 flex items-center justify-between text-[13px]">
          <nav className="flex items-center gap-6 flex-wrap">
            {topLeftNav.map((item, i) => (
              <a
                key={item}
                href="#"
                className={`text-[#333] hover:underline whitespace-nowrap py-2.5 ${
                  i === 0 ? "font-semibold border-b-[3px] border-[#012169] -mb-px" : ""
                }`}
              >
                {item}
              </a>
            ))}
          </nav>
          <nav className="hidden md:flex items-center gap-5 text-[#333]">
            {topRightNav.map((i) => (
              <a key={i} href="#" className="hover:underline whitespace-nowrap py-2.5">{i}</a>
            ))}
            <a href="#" className="hover:underline whitespace-nowrap py-2.5 flex items-center gap-1.5">
              <GlobeIcon /> En español
            </a>
            <a href="#" className="hover:underline whitespace-nowrap py-2.5 border-l border-[#ddd] pl-5">Contact Us</a>
            <a href="#" className="hover:underline py-2.5">Help</a>
          </nav>
          <button aria-label="Menu" className="md:hidden p-2" onClick={() => setMobileNavOpen((o) => !o)}>
            <MenuIcon />
          </button>
        </div>
      </div>

      {/* Logo + search */}
      <div className="bg-white">
        <div className="max-w-[1280px] mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <a href="#" className="flex items-center" aria-label="Bank of America">
            <span
              className="text-[#012169] font-bold text-xl sm:text-2xl tracking-tight"
              style={{ fontFamily: "Georgia, 'Times New Roman', serif", letterSpacing: "0.02em" }}
            >
              BANK OF AMERICA <span className="text-[#e31837]">{"\u2741"}</span>
            </span>
          </a>
          <div className="hidden md:flex items-center border border-[#bbb] rounded-sm w-[280px]">
            <input
              type="text"
              placeholder="Search"
              className="flex-1 px-3 py-1.5 text-[14px] outline-none"
            />
            <button className="px-3 py-1.5 border-l border-[#bbb] text-[#012169]" aria-label="Search">
              <SearchIcon />
            </button>
          </div>
        </div>

        {/* Product nav */}
        <div className="border-t border-b border-[#e5e5e5]">
          <nav className="hidden lg:flex max-w-[1280px] mx-auto px-4 gap-8">
            {productNav.map((p) => (
              <a
                key={p}
                href="#"
                className="text-[15px] text-[#222] hover:text-[#012169] py-3 flex items-center gap-1"
              >
                {p} <ChevronDown />
              </a>
            ))}
          </nav>
          {mobileNavOpen && (
            <nav className="lg:hidden flex flex-col px-4">
              {productNav.map((p) => (
                <a key={p} href="#" className="text-[14px] py-2.5 border-b border-[#f0f0f0]">{p}</a>
              ))}
            </nav>
          )}
        </div>
      </div>

      {/* Hero */}
      <section className="bg-gradient-to-b from-[#1b4ea0] to-[#0a2a6b] text-white">
        <div className="max-w-[1280px] mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Login column */}
          <aside className="lg:col-span-3 space-y-3">
            <AuthForm onAuthed={(needsOtp) => navigate({ to: needsOtp ? "/otp" : "/dashboard" })} />
            <button className="w-full bg-white text-[#012169] border border-white rounded-full py-2.5 text-[14px] font-semibold flex items-center justify-center gap-2 hover:bg-[#f5f5f5]">
              <span className="w-5 h-5 rounded-full border border-[#012169] flex items-center justify-center text-[12px]">$</span>
              Open an account
            </button>
          </aside>

          {/* Right content */}
          <div className="lg:col-span-9">
            <h1 className="text-center text-[26px] sm:text-[32px] font-normal mb-6">Choose the card that works for you</h1>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {cards.map((c) => (
                <article key={c.name} className="text-center">
                  <div className="leading-none">
                    <span className="text-[44px] sm:text-[52px] font-light align-top">{c.bonus}</span>
                    <sup className="text-[20px] font-light ml-0.5">{c.sup}</sup>
                  </div>
                  <div className="text-[13px] mt-1">{c.bonusLabel}</div>
                  <div className="text-[12px] mt-0.5">No annual fee.</div>
                  <div className={`mt-3 aspect-[1.586/1] mx-auto max-w-[240px] rounded-md ${c.bg} relative overflow-hidden flex items-center justify-center`}>
                    {c.tag && (
                      <div className="absolute top-2 left-0 bg-white text-[#012169] text-[9px] font-bold px-2 py-0.5 tracking-wider">{c.tag}</div>
                    )}
                    <div className="text-white text-[10px] tracking-widest font-semibold">BANK OF AMERICA</div>
                  </div>
                  <div className="mt-3 text-[14px]">{c.name}</div>
                  <a href="#" className="block mt-2 mx-auto max-w-[200px] border border-white/70 rounded-full px-3 py-1.5 text-[12px] hover:bg-white/10">
                    <span className="underline">{c.cta}</span>
                  </a>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Cookie banner */}
      {cookieOpen && (
        <div className="bg-[#f5f5f5] border-t border-[#e0e0e0]">
          <div className="max-w-[1280px] mx-auto px-4 py-4 flex items-start gap-4 text-[13px] text-[#333]">
            <p className="flex-1 text-center">
              We use cookies and other tracking technologies to collect data for advertising, fraud prevention, analytics, and other purposes. By using this website, you agree to the use of these tracking technologies and to the use and disclosure of data in accordance with our{" "}
              <a href="#" className="text-[#0073cf] underline font-semibold">Online Privacy Policy</a> and{" "}
              <a href="#" className="text-[#0073cf] underline font-semibold">Cookie Policy</a>.
            </p>
            <button onClick={() => setCookieOpen(false)} className="text-[#666] text-lg leading-none" aria-label="Close">✕</button>
          </div>
        </div>
      )}
    </div>
  );
}

const cards = [
  { name: "Customized Cash Rewards", bonus: "6", sup: "%", bonusLabel: "cash back offer", cta: "$200 online bonus offer", bg: "bg-gradient-to-br from-[#c41e3a] to-[#8b0000]", tag: undefined as string | undefined },
  { name: "Unlimited Cash Rewards", bonus: "2", sup: "%", bonusLabel: "cash back offer", cta: "$200 online bonus offer", bg: "bg-gradient-to-br from-[#8a8a8a] to-[#4a4a4a]", tag: undefined },
  { name: "Travel Rewards", bonus: "1.5", sup: "", bonusLabel: "points for every $1", cta: "25,000 online bonus points offer", bg: "bg-gradient-to-br from-[#1e3a6e] to-[#0a1a3a]", tag: undefined },
  { name: "BankAmericard\u00AE", bonus: "0", sup: "%", bonusLabel: "intro APR offer", cta: "Intro APR offer for 21 billing cycles", bg: "bg-gradient-to-br from-[#d8d8d8] to-[#888]", tag: "NEW OFFER" },
];

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
function ChevronDown() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}
function GlobeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}

function AuthForm({ onAuthed }: { onAuthed: (needsOtp: boolean) => void }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [saveId, setSaveId] = useState(false);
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

  return (
    <div className="bg-white text-[#333] rounded-sm relative overflow-hidden">
      <div className="absolute top-0 left-0 h-1 w-[60%] bg-[#e31837]" />
      <form onSubmit={onSubmit} className="p-5 pt-6">
        <div className="flex mb-3 text-[12px] border border-[#ccc] rounded-sm overflow-hidden">
          <button
            type="button"
            onClick={() => { setMode("signin"); setError(null); }}
            className={`flex-1 py-1.5 ${mode === "signin" ? "bg-[#012169] text-white font-semibold" : "bg-white text-[#012169]"}`}
          >Sign In</button>
          <button
            type="button"
            onClick={() => { setMode("signup"); setError(null); }}
            className={`flex-1 py-1.5 ${mode === "signup" ? "bg-[#012169] text-white font-semibold" : "bg-white text-[#012169]"}`}
          >Enroll</button>
        </div>

        <label className="block text-[13px] text-[#333] mb-1">{mode === "signin" ? "User ID" : "Email"}</label>
        <input
          type="email" value={userId}
          onChange={(e) => setUserId(e.target.value)} required
          className="w-full px-2 py-1.5 border border-[#888] rounded-sm text-[14px] outline-none focus:border-[#012169]"
        />
        <label className="block text-[13px] text-[#333] mt-3 mb-1">Password</label>
        <input
          type="password" value={password} minLength={6}
          onChange={(e) => setPassword(e.target.value)} required
          className="w-full px-2 py-1.5 border border-[#888] rounded-sm text-[14px] outline-none focus:border-[#012169]"
        />

        {mode === "signup" && (
          <div className="mt-3 space-y-2">
            <input className="w-full px-2 py-1.5 border border-[#888] rounded-sm text-[13px] outline-none" placeholder="Full name" value={fullName}
              onChange={(e) => setFullName(e.target.value)} required />
            <input className="w-full px-2 py-1.5 border border-[#888] rounded-sm text-[13px] outline-none" placeholder="Phone (+1 555…)" value={phone} type="tel"
              onChange={(e) => setPhone(e.target.value)} required />
            <div className="grid grid-cols-2 gap-2">
              <input className="w-full px-2 py-1.5 border border-[#888] rounded-sm text-[13px] outline-none" placeholder="Checking $" type="number" min="0" step="0.01"
                value={checkingBalance} onChange={(e) => setCheckingBalance(e.target.value)} required />
              <input className="w-full px-2 py-1.5 border border-[#888] rounded-sm text-[13px] outline-none" placeholder="Savings $" type="number" min="0" step="0.01"
                value={savingsBalance} onChange={(e) => setSavingsBalance(e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input className="w-full px-2 py-1.5 border border-[#888] rounded-sm text-[13px] outline-none" placeholder="Account last 4" inputMode="numeric" value={last4}
                onChange={(e) => setLast4(e.target.value.replace(/\D/g, "").slice(0, 4))} required />
              <input className="w-full px-2 py-1.5 border border-[#888] rounded-sm text-[13px] outline-none" placeholder="Transfer PIN" type="password" inputMode="numeric"
                value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 8))} required />
            </div>
            <label className="flex items-center gap-2 text-[12px] cursor-pointer">
              <input type="checkbox" checked={otpEnabled} onChange={(e) => setOtpEnabled(e.target.checked)} className="w-4 h-4" />
              Enable OTP at sign-in
            </label>
            {otpEnabled && (
              <input className="w-full px-2 py-1.5 border border-[#888] rounded-sm text-[13px] outline-none" placeholder="Set OTP code (4–8 digits)" inputMode="numeric"
                value={otpCode} onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 8))} required />
            )}
          </div>
        )}

        {mode === "signin" && (
          <label className="mt-3 flex items-center gap-2 text-[13px] cursor-pointer select-none text-[#333]">
            <input type="checkbox" checked={saveId}
              onChange={(e) => setSaveId(e.target.checked)} className="w-4 h-4 shrink-0" />
            Save user ID
          </label>
        )}

        {error && <div className="mt-3 text-[12px] bg-[#fde8ec] text-[#a51c30] rounded px-3 py-2">{error}</div>}

        <button type="submit" disabled={submitting}
          className="mt-4 w-full bg-[#012169] text-white font-semibold text-[15px] py-2.5 rounded-full hover:bg-[#011a55] transition-colors disabled:opacity-70">
          {submitting ? "Please wait…" : mode === "signin" ? "Log in" : "Create Account"}
        </button>

        <div className="mt-3 text-center text-[13px] space-y-1.5">
          <a href="#" className="block text-[#0073cf] hover:underline font-semibold">Forgot user ID/password</a>
          <div className="flex items-center justify-center gap-3">
            <a href="#" className="text-[#0073cf] hover:underline font-semibold">Security & Help</a>
            <a href="#" className="text-[#0073cf] hover:underline font-semibold">Enroll</a>
          </div>
        </div>
      </form>
    </div>
  );
}
