import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      throw redirect({ to: "/" });
    }
    const { data: adminRole } = await supabase
      .from("user_roles")
      .select("user_id")
      .eq("user_id", data.user.id)
      .eq("role", "admin")
      .maybeSingle();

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
