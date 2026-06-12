import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/otp")({
  head: () => ({
    meta: [
      { title: "Bank of America | Verify Identity" },
      { name: "description", content: "Enter the one-time code we sent to verify your identity." },
    ],
  }),
  component: OtpPage,
});

function OtpPage() {
  const navigate = useNavigate();
  const [digits, setDigits] = useState<string[]>(Array(8).fill(""));
  const [expectedLen, setExpectedLen] = useState(6);
  const [storedOtp, setStoredOtp] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        navigate({ to: "/" });
        return;
      }
      const { data: prof } = await supabase
        .from("profiles").select("otp_code").eq("id", data.user.id).maybeSingle();
      if (!prof?.otp_code) {
        navigate({ to: "/dashboard" });
        return;
      }
      setStoredOtp(prof.otp_code);
      setExpectedLen(prof.otp_code.length);
      setDigits(Array(prof.otp_code.length).fill(""));
      setLoading(false);
      setTimeout(() => inputs.current[0]?.focus(), 0);
    })();
  }, [navigate]);

  const setDigit = (i: number, v: string) => {
    const ch = v.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[i] = ch;
    setDigits(next);
    if (ch && i < expectedLen - 1) inputs.current[i + 1]?.focus();
  };

  const onKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
  };

  const onPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const txt = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, expectedLen);
    if (!txt) return;
    e.preventDefault();
    const next = Array(expectedLen).fill("");
    for (let i = 0; i < txt.length; i++) next[i] = txt[i];
    setDigits(next);
    inputs.current[Math.min(txt.length, expectedLen - 1)]?.focus();
  };

  const complete = digits.slice(0, expectedLen).every((d) => d !== "");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complete) return;
    const entered = digits.slice(0, expectedLen).join("");
    if (entered !== storedOtp) {
      setError("Incorrect code. Try again.");
      return;
    }
    sessionStorage.removeItem("boa_pending_otp");
    navigate({ to: "/dashboard" });
  };

  return (
    <div
      className="min-h-screen bg-white text-[#333] flex flex-col"
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      <header className="border-b border-[#e0e0e0]">
        <div className="max-w-[1180px] mx-auto px-4 py-4 flex items-center gap-2">
          <span
            className="text-[#012169] font-bold tracking-tight text-[18px] sm:text-[22px]"
            style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
          >
            BANK OF AMERICA
          </span>
          <svg width="28" height="9" viewBox="0 0 46 14" aria-hidden>
            <path d="M0 2 L30 0 L46 2 L40 4 L10 4 Z" fill="#012169" />
            <path d="M2 6 L32 4 L44 6 L38 8 L12 8 Z" fill="#e31837" />
            <path d="M4 10 L34 8 L42 10 L36 12 L14 12 Z" fill="#e31837" />
          </svg>
        </div>
      </header>

      <main className="flex-1 flex items-start justify-center px-4 py-10">
        <form
          onSubmit={onSubmit}
          className="w-full max-w-[440px] border border-[#e0e0e0] rounded-md p-6 sm:p-8 shadow-sm"
        >
          <h1 className="text-[22px] sm:text-[24px] text-[#012169] font-semibold">
            Verify it's you
          </h1>
          <p className="mt-2 text-[14px] text-[#555]">
            Enter your {expectedLen}-digit one-time passcode to continue.
          </p>

          {loading ? (
            <p className="mt-6 text-[13px] text-[#666]">Loading…</p>
          ) : (
            <div className="mt-6 flex gap-2 sm:gap-3 justify-between flex-wrap" onPaste={onPaste}>
              {digits.slice(0, expectedLen).map((d, i) => (
                <input
                  key={i}
                  ref={(el) => { inputs.current[i] = el; }}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={1}
                  value={d}
                  onChange={(e) => setDigit(i, e.target.value)}
                  onKeyDown={(e) => onKey(i, e)}
                  aria-label={`Digit ${i + 1}`}
                  className="w-10 h-12 sm:w-12 sm:h-14 text-center text-[20px] font-semibold text-[#012169] border border-[#bbb] rounded-md outline-none focus:border-[#012169] focus:ring-2 focus:ring-[#012169]/30"
                />
              ))}
            </div>
          )}

          {error && <div className="mt-3 text-[13px] text-[#a51c30]">{error}</div>}

          <button
            type="submit"
            disabled={!complete}
            className="mt-6 w-full bg-[#e31837] disabled:bg-[#e3183780] text-white font-semibold text-[15px] py-3 rounded-full hover:bg-[#c61530] transition-colors"
          >
            Continue
          </button>

          <div className="mt-4 flex items-center justify-between text-[13px]">
            <button
              type="button"
              onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/" }); }}
              className="text-[#0073cf] underline hover:no-underline"
            >
              Back to sign in
            </button>
          </div>

          <p className="mt-6 text-[12px] text-[#777] leading-relaxed">
            Don't share this code with anyone. Bank of America will never ask you for your one-time passcode.
          </p>
        </form>
      </main>
    </div>
  );
}
