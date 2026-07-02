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
            <img
              src="https://i.ibb.co/wrz3h5mg/8cca67ff371aeb80b9d108df9a15faa1.png"
              alt="Bank of America"
              className="h-20 sm:h-24 w-auto"
            />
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
            <AuthForm onAuthed={(to) => navigate({ to })} />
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
                  <div className="mt-3 mx-auto max-w-[240px] relative">
                    <img
                      src={c.image}
                      alt={c.name}
                      className="w-full h-auto rounded-md"
                      loading="lazy"
                    />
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

      {/* Checking offers section */}
      <section className="bg-[#e8f0f8]">
        <div className="max-w-[1280px] mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Left offer — Cash offer up to $500 */}
          <article
            className="relative rounded-sm overflow-hidden shadow-sm bg-cover bg-center min-h-[260px] flex"
            style={{ backgroundImage: "url('https://i.ibb.co/GQSTP30g/assets-images-site-hp-assets-super-highlights-consumer-deposits-en-checking-cd-shl-dda-722-8080371-e.webp')" }}
          >
            <div className="bg-white/95 m-4 p-4 rounded-sm self-end max-w-[78%]">
              <div className="text-[11px] text-[#666] uppercase tracking-wider mb-1">New Checking Customers</div>
              <div className="text-[#e31837] text-[20px] font-semibold mb-2">Cash offer up to $500</div>
              <p className="text-[13px] text-[#333] mb-3">Start by opening a new eligible checking account.</p>
              <a href="#" className="text-[#0073cf] text-[13px] font-semibold hover:underline">See details</a>
            </div>
          </article>

          {/* Center amounts */}
          <div className="text-center text-[#012169]">
            <div className="text-[28px] font-light leading-tight">$100</div>
            <div className="text-[12px] text-[#0073cf] mb-1">cash offer</div>
            <div className="text-[36px] font-light leading-tight">$300</div>
            <div className="text-[12px] text-[#0073cf] mb-1">cash offer</div>
            <div className="text-[48px] font-light leading-tight">$500</div>
            <div className="text-[12px] text-[#0073cf]">cash offer</div>
          </div>

          {/* Right promo — Change the game */}
          <article
            className="relative rounded-sm overflow-hidden shadow-sm bg-cover bg-center min-h-[260px] flex"
            style={{ backgroundImage: "url('https://i.ibb.co/4wR9NQtx/assets-images-site-hp-assets-super-highlights-consumer-enterprise-en-ent-shl-akers-8713461-718-gc.webp')" }}
          >
            <div className="bg-white/95 m-4 p-4 rounded-sm self-end max-w-[78%]">
              <div className="text-[#e31837] text-[18px] font-semibold mb-2">Change the game</div>
              <p className="text-[13px] text-[#333] mb-3">
                Bank of America champions everyone who dares to ask — What would you like the power to do?
              </p>
              <a href="#" className="text-[#0073cf] text-[13px] font-semibold hover:underline">Learn more</a>
            </div>
          </article>
        </div>
      </section>

      {/* Icon features section */}
      <section className="bg-white border-t border-[#e5e5e5]">
        <div className="max-w-[1280px] mx-auto px-4 py-10 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="mx-auto w-14 h-14 mb-3 flex items-center justify-center">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="#012169" strokeWidth="1.5">
                <rect x="6" y="10" width="36" height="24" rx="3" />
                <path d="M6 18h36" />
                <path d="M14 34h20" />
              </svg>
            </div>
            <div className="text-[#e31837] text-[14px] font-semibold">6% customized</div>
            <div className="text-[#e31837] text-[14px] font-semibold">cash rewards</div>
          </div>
          <div className="text-center">
            <div className="mx-auto w-14 h-14 mb-3 flex items-center justify-center">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="#e31837" strokeWidth="1.5">
                <circle cx="24" cy="24" r="16" />
                <path d="M24 16v16M16 24h16" />
              </svg>
            </div>
            <div className="text-[#e31837] text-[14px] font-semibold">Cash offer up to $500</div>
          </div>
          <div className="text-center">
            <div className="mx-auto w-14 h-14 mb-3 flex items-center justify-center">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="#e31837" strokeWidth="1.5">
                <path d="M24 8c-6 0-12 5-12 12 0 8 12 20 12 20s12-12 12-20c0-7-6-12-12-12z" />
                <circle cx="24" cy="20" r="4" />
              </svg>
            </div>
            <div className="text-[#e31837] text-[14px] font-semibold">Custom mobile alerts</div>
          </div>
          <div className="text-center">
            <div className="mx-auto w-14 h-14 mb-3 flex items-center justify-center">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="#012169" strokeWidth="1.5">
                <path d="M12 36c0-6.6 5.4-12 12-12s12 5.4 12 12" />
                <circle cx="24" cy="18" r="6" />
                <path d="M6 40h36" />
              </svg>
            </div>
            <div className="text-[#012169] text-[12px] font-bold tracking-wider">MERRILL</div>
            <div className="text-[#012169] text-[10px] tracking-wider">A BANK OF AMERICA COMPANY</div>
            <div className="text-[#333] text-[14px] mt-1">Solutions built around you</div>
          </div>
        </div>
      </section>

      {/* Bottom promo banner */}
      <div className="bg-white border-t border-[#e5e5e5]">
        <div className="max-w-[1280px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 48 48" fill="none" stroke="#e31837" strokeWidth="2">
                <circle cx="24" cy="24" r="16" />
                <path d="M24 16v16M16 24h16" />
              </svg>
            </div>
            <span className="text-[13px] text-[#333]">
              <strong className="text-[#e31837]">CASH OFFER UP TO $500</strong> for new checking customers{" "}
              <a href="#" className="text-[#0073cf] font-semibold hover:underline">See details &gt;</a>
            </span>
          </div>
          <button className="text-[#666] text-lg leading-none" aria-label="Close">✕</button>
        </div>
      </div>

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
  { name: "Customized Cash Rewards", bonus: "6", sup: "%", bonusLabel: "cash back offer", cta: "$200 online bonus offer", image: "https://i.ibb.co/r2443WhG/assets-images-site-hp-assets-mastheads-consumer-cards-en-4-card-card-mh-cust-newcrd2-8478822-e.webp" },
  { name: "Unlimited Cash Rewards", bonus: "2", sup: "%", bonusLabel: "cash back offer", cta: "$200 online bonus offer", image: "https://i.ibb.co/21kCQRM5/assets-images-site-hp-assets-mastheads-consumer-cards-en-4-card-card-mh-un-newcrd2-8478822-e.webp" },
  { name: "Travel Rewards", bonus: "1.5", sup: "", bonusLabel: "points for every $1", cta: "25,000 online bonus points offer", image: "https://i.ibb.co/tTz7m7YG/assets-images-site-hp-assets-mastheads-consumer-cards-en-4-card-card-mh-5779014-Travel-3.webp" },
  { name: "BankAmericard\u00AE", bonus: "0", sup: "%", bonusLabel: "intro APR offer", cta: "Intro APR offer for 21 billing cycles", image: "https://i.ibb.co/fzKLsSNB/assets-images-site-hp-assets-mastheads-consumer-cards-en-4-card-card-mh-bac-no-8694270-e.webp" },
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

function AuthForm({ onAuthed }: { onAuthed: (to: "/admin" | "/otp" | "/dashboard") => void }) {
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
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;
      const { data: adminRole } = await supabase
        .from("user_roles")
        .select("user_id")
        .eq("user_id", data.user.id)
        .eq("role", "admin")
        .maybeSingle();
      navigate({ to: adminRole ? "/admin" : "/dashboard" });
    })();
  }, [navigate]);

  async function handleSignIn(email: string, pwd: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password: pwd });
    if (error) throw error;
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw new Error("Session not found");

    const { data: adminRole, error: roleError } = await supabase
      .from("user_roles")
      .select("user_id")
      .eq("user_id", u.user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (roleError) throw roleError;
    if (adminRole) {
      sessionStorage.removeItem("boa_pending_otp");
      onAuthed("/admin");
      return;
    }

    const { data: prof } = await supabase
      .from("profiles").select("otp_code").eq("id", u.user.id).maybeSingle();
    const needsOtp = !!prof?.otp_code;
    if (needsOtp) sessionStorage.setItem("boa_pending_otp", "1");
    onAuthed(needsOtp ? "/otp" : "/dashboard");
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
