import { createServerFn } from "@tanstack/react-start";

export const getAdminSession = createServerFn({ method: "GET" }).handler(async () => {
  const { requireAdminContext } = await import("./admin-auth.server");
  const admin = await requireAdminContext();
  return { isAdmin: true, userId: admin.userId };
});