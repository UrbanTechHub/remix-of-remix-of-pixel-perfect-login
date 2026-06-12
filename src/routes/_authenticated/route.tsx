import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      throw redirect({ to: "/" });
    }
    if (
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
