import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";

export const Route = createFileRoute("/_authenticated/inbox")({
  head: () => ({ meta: [{ title: "Bank of America | Inbox" }] }),
  component: InboxPage,
});

const messages = [
  { from: "Bank of America", subject: "Your statement is ready", date: "Jun 10", body: "Your June statement for Business Adv Checking is available to view online." },
  { from: "Security Team", subject: "New sign-in detected", date: "Jun 8", body: "We noticed a sign-in from a new device. If this was you, no action is needed." },
  { from: "Bank of America", subject: "Preferred Rewards update", date: "Jun 2", body: "You've earned new benefits in your Preferred Rewards for Business program." },
  { from: "Customer Service", subject: "Welcome to Online Banking", date: "May 28", body: "Thanks for enrolling. Here are tips to get the most out of your account." },
];

function InboxPage() {
  return (
    <PageShell title="Inbox">
      <section className="bg-white rounded-md shadow-sm overflow-hidden">
        <div className="h-[6px] flex">
          <span className="flex-1 bg-[#a51c30]" />
          <span className="flex-1 bg-[#012169]" />
        </div>
        {messages.map((m, i) => (
          <div key={i} className="px-4 py-3 border-b border-[#eee] last:border-b-0">
            <div className="flex items-center justify-between">
              <div className="font-semibold text-[14px] text-[#012169]">{m.from}</div>
              <div className="text-[12px] text-[#666]">{m.date}</div>
            </div>
            <div className="text-[14px] font-semibold mt-1">{m.subject}</div>
            <div className="text-[13px] text-[#555] mt-1">{m.body}</div>
          </div>
        ))}
      </section>
    </PageShell>
  );
}
