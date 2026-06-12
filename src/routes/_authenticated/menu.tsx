import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/menu")({
  head: () => ({ meta: [{ title: "Bank of America | Menu" }] }),
  component: MenuPage,
});

function MenuPage() {
  const navigate = useNavigate();
  const links: Array<{ label: string; to?: "/dashboard" | "/transfer" | "/deposit-checks" | "/services" | "/inbox" | "/products" | "/profile" }> = [
    { label: "Accounts", to: "/dashboard" },
    { label: "Pay & Transfer", to: "/transfer" },
    { label: "Deposit Checks", to: "/deposit-checks" },
    { label: "Inbox", to: "/inbox" },
    { label: "Products & Offers", to: "/products" },
    { label: "Services", to: "/services" },
    { label: "Profile & Settings", to: "/profile" },
  ];

  async function signOut() {
    sessionStorage.removeItem("boa_pending_otp");
    await supabase.auth.signOut();
    navigate({ to: "/" });
  }

  return (
    <PageShell title="Menu">
      <section className="bg-white rounded-md shadow-sm overflow-hidden">
        <div className="h-[6px] flex">
          <span className="flex-1 bg-[#a51c30]" />
          <span className="flex-1 bg-[#012169]" />
        </div>
        {links.map((l) => (
          <button key={l.label} onClick={() => l.to && navigate({ to: l.to })}
            className="w-full text-left px-4 py-3 border-b border-[#eee] last:border-b-0 hover:bg-[#f8f8f8] flex items-center justify-between">
            <span className="text-[14px] font-semibold">{l.label}</span>
            <svg width="10" height="14" viewBox="0 0 10 14" fill="none" stroke="#999" strokeWidth="2"><path d="M2 2l5 5-5 5"/></svg>
          </button>
        ))}
        <button onClick={signOut}
          className="w-full text-left px-4 py-3 hover:bg-[#f8f8f8] flex items-center justify-between text-[#a51c30] font-semibold">
          Log out
        </button>
      </section>
    </PageShell>
  );
}
