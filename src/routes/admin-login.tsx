import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin-login")({
  head: () => ({
    meta: [
      { title: "Admin Sign In" },
      { name: "description", content: "Administrator sign in." },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@mail.com");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      // Clear any stale regular-user session / OTP gate before admin sign-in.
      sessionStorage.removeItem("boa_pending_otp");
      await supabase.auth.signOut({ scope: "local" });

      const { data: signInData, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      if (signInData.session) {
        await supabase.auth.setSession({
          access_token: signInData.session.access_token,
          refresh_token: signInData.session.refresh_token,
        });
      }

      const userId = signInData.user?.id;
      if (!userId) throw new Error("Session not found");

      const { data: adminRole, error: rErr } = await supabase
        .from("user_roles")
        .select("user_id")
        .eq("user_id", userId)
        .eq("role", "admin")
        .maybeSingle();
      if (rErr) throw rErr;
      if (!adminRole) {
        await supabase.auth.signOut();
        throw new Error("This account is not an administrator.");
      }
      navigate({ to: "/admin", replace: true });
    } catch (e: any) {
      setErr(e.message ?? "Sign in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm bg-slate-800 p-8 rounded-lg shadow-xl space-y-5 border border-slate-700">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Admin Console</h1>
          <p className="text-sm text-slate-400 mt-1">Restricted access</p>
        </div>
        <div className="space-y-1">
          <label className="text-xs uppercase tracking-wide text-slate-400">Email</label>
          <input
            type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 focus:outline-none focus:border-red-500"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs uppercase tracking-wide text-slate-400">Password</label>
          <input
            type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-700 focus:outline-none focus:border-red-500"
          />
        </div>
        {err && <div className="text-sm text-red-400">{err}</div>}
        <button disabled={loading} className="w-full py-2 rounded bg-red-600 hover:bg-red-500 font-semibold disabled:opacity-50">
          {loading ? "Signing in..." : "Sign in"}
        </button>
        <Link to="/" className="block text-center text-xs text-slate-400 hover:text-slate-200">
          ← Back to site
        </Link>
      </form>
    </div>
  );
}
