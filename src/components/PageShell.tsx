import { useNavigate, useRouterState } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/lib/bankStore";
import type { ReactNode } from "react";

export function PageShell({ title, children }: { title: string; children: ReactNode }) {
  const navigate = useNavigate();
  const { profile } = useProfile();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const displayName = profile?.full_name?.trim() || profile?.email || "Account holder";
  const initials =
    displayName.split(/\s+/).map((s) => s[0]).filter(Boolean).slice(0, 2).join("").toUpperCase() || "U";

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
      <header className="bg-white border-b border-[#e5e5e5]">
        <div className="max-w-[720px] mx-auto px-4 pt-3 pb-3">
          <div className="flex items-start justify-between">
            <button
              onClick={() => navigate({ to: "/dashboard" })}
              className="flex flex-col items-center text-[#012169]"
              aria-label="Back"
            >
              <svg width="22" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 18l-6-6 6-6" />
              </svg>
              <span className="text-[11px] mt-1">Back</span>
            </button>
            <div className="flex items-start gap-5 text-[#012169]">
              <div className="w-9 h-9 rounded-full bg-[#a51c30] text-white flex items-center justify-center text-[13px] font-semibold">
                {initials}
              </div>
              <button onClick={signOut} className="flex flex-col items-center text-[#012169]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <path d="M16 17l5-5-5-5M21 12H9" />
                </svg>
                <span className="text-[11px] mt-1">Log out</span>
              </button>
            </div>
          </div>
          <h1 className="mt-4 text-[20px] sm:text-[22px] font-bold text-[#012169]">{title}</h1>
        </div>
      </header>

      <main className="flex-1 pb-24">
        <div className="max-w-[720px] mx-auto px-4 pt-4">{children}</div>
      </main>

      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-[#e5e5e5]">
        <div className="max-w-[720px] mx-auto grid grid-cols-4 text-[11px]">
          <BottomItem active={pathname === "/dashboard"} label="Accounts" onClick={() => navigate({ to: "/dashboard" })}
            icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M15 9a3 3 0 0 0-3-2c-1.7 0-3 1-3 2.5S10 12 12 12s3 1 3 2.5S13.7 17 12 17a3 3 0 0 1-3-2M12 6v2M12 16v2"/></svg>} />
          <BottomItem active={pathname === "/transfer"} label="Pay & Transfer" onClick={() => navigate({ to: "/transfer" })}
            icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M8 10h8l-2-2M16 14H8l2 2"/></svg>} />
          <BottomItem active={pathname === "/deposit-checks"} label="Deposit Checks" onClick={() => navigate({ to: "/deposit-checks" })}
            icon={<svg width="24" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="6" width="20" height="12" rx="1"/><path d="M6 10h6M6 14h4M16 10v4"/></svg>} />
          <BottomItem active={pathname === "/services"} label="Services" onClick={() => navigate({ to: "/services" })}
            icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l1-4h16l1 4M3 9v11h18V9M3 9h18M9 13h6"/></svg>} />
        </div>
      </nav>
    </div>
  );
}

function BottomItem({ icon, label, active, onClick }: { icon: ReactNode; label: string; active?: boolean; onClick?: () => void }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center gap-1 py-2 ${active ? "text-[#012169]" : "text-[#666]"}`}>
      {icon}
      <span className="text-[11px]">{label}</span>
    </button>
  );
}
