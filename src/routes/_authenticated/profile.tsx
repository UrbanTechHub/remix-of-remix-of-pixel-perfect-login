import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { useProfile } from "@/lib/bankStore";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "Bank of America | Profile" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { profile, loading } = useProfile();
  return (
    <PageShell title="Profile & Settings">
      <section className="bg-white rounded-md shadow-sm overflow-hidden">
        <div className="h-[6px] flex">
          <span className="flex-1 bg-[#a51c30]" />
          <span className="flex-1 bg-[#012169]" />
        </div>
        {loading || !profile ? (
          <div className="px-4 py-6 text-[14px] text-[#666]">Loading…</div>
        ) : (
          <dl className="divide-y divide-[#eee]">
            {[
              ["Full name", profile.full_name || "—"],
              ["Email", profile.email || "—"],
              ["Phone", profile.phone || "—"],
              ["Account last 4", profile.account_last4 || "—"],
              ["OTP enabled", profile.otp_code ? "Yes" : "No"],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between px-4 py-3">
                <dt className="text-[13px] text-[#666]">{k}</dt>
                <dd className="text-[14px] font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>
    </PageShell>
  );
}
