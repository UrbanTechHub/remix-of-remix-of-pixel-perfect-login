import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";

export const Route = createFileRoute("/_authenticated/services")({
  head: () => ({ meta: [{ title: "Bank of America | Services" }] }),
  component: ServicesPage,
});

function ServicesPage() {
  const navigate = useNavigate();
  const items = [
    { label: "Pay & Transfer", to: "/transfer" as const },
    { label: "Deposit Checks", to: "/deposit-checks" as const },
    { label: "Inbox", to: "/inbox" as const },
    { label: "Products & Offers", to: "/products" as const },
  ];
  const helpers = [
    "Order Checks", "Replace Debit Card", "Set Travel Notice", "Stop Payment",
    "Wire Transfer Details", "Statements & Documents", "Tax Forms", "Contact Customer Service",
  ];

  return (
    <PageShell title="Services">
      <section className="bg-white rounded-md shadow-sm overflow-hidden">
        <div className="h-[6px] flex">
          <span className="flex-1 bg-[#a51c30]" />
          <span className="flex-1 bg-[#012169]" />
        </div>
        <div className="px-4 py-3 border-b border-[#eee] font-bold text-[15px]">Quick Actions</div>
        {items.map((it) => (
          <button key={it.label} onClick={() => navigate({ to: it.to })}
            className="w-full text-left px-4 py-3 border-b border-[#eee] last:border-b-0 hover:bg-[#f8f8f8] flex items-center justify-between">
            <span className="text-[14px] font-semibold">{it.label}</span>
            <svg width="10" height="14" viewBox="0 0 10 14" fill="none" stroke="#999" strokeWidth="2"><path d="M2 2l5 5-5 5"/></svg>
          </button>
        ))}
      </section>

      <section className="bg-white rounded-md shadow-sm overflow-hidden mt-3">
        <div className="h-[6px] flex">
          <span className="flex-1 bg-[#a51c30]" />
          <span className="flex-1 bg-[#012169]" />
        </div>
        <div className="px-4 py-3 border-b border-[#eee] font-bold text-[15px]">Account Services</div>
        {helpers.map((h) => (
          <button key={h} className="w-full text-left px-4 py-3 border-b border-[#eee] last:border-b-0 hover:bg-[#f8f8f8] flex items-center justify-between">
            <span className="text-[14px]">{h}</span>
            <svg width="10" height="14" viewBox="0 0 10 14" fill="none" stroke="#999" strokeWidth="2"><path d="M2 2l5 5-5 5"/></svg>
          </button>
        ))}
      </section>
    </PageShell>
  );
}
