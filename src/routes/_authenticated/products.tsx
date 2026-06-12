import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";

export const Route = createFileRoute("/_authenticated/products")({
  head: () => ({ meta: [{ title: "Bank of America | Products & Offers" }] }),
  component: ProductsPage,
});

const products = [
  { name: "Customized Cash Rewards Credit Card", desc: "Earn 3% cash back in a category of your choice.", cta: "Apply now" },
  { name: "Business Advantage Savings", desc: "Earn interest while building your business reserves.", cta: "Open account" },
  { name: "Auto Loan", desc: "Competitive rates for new or used vehicle purchases.", cta: "Get a rate" },
  { name: "Home Equity Line of Credit", desc: "Use your home's equity to finance projects or consolidate debt.", cta: "Learn more" },
];

function ProductsPage() {
  return (
    <PageShell title="Products & Offers">
      <div className="space-y-3">
        {products.map((p) => (
          <section key={p.name} className="bg-white rounded-md shadow-sm overflow-hidden">
            <div className="h-[6px] flex">
              <span className="flex-1 bg-[#a51c30]" />
              <span className="flex-1 bg-[#012169]" />
            </div>
            <div className="px-4 py-3">
              <div className="font-bold text-[15px]">{p.name}</div>
              <div className="text-[13px] text-[#555] mt-1">{p.desc}</div>
              <button className="mt-3 bg-[#e31837] text-white text-[13px] font-semibold px-4 py-2 rounded-full hover:bg-[#c61530]">
                {p.cta}
              </button>
            </div>
          </section>
        ))}
      </div>
    </PageShell>
  );
}
