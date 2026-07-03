import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { getAdminSession } from "@/lib/admin-auth.functions";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      throw redirect({ to: "/" });
    }
    const adminSession = await getAdminSession().catch(() => null);
    const adminRole = adminSession?.isAdmin === true;

    if (adminRole && location.pathname !== "/admin") {
      throw redirect({ to: "/admin" });
    }

    if (
      !adminRole &&
      typeof window !== "undefined" &&
      sessionStorage.getItem("boa_pending_otp") === "1" &&
      location.pathname !== "/otp"
    ) {
      throw redirect({ to: "/otp" });
    }

    return { user: data.user };
  },
  component: () => <Outlet />,
});
