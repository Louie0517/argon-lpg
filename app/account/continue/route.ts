import { auth } from "@/auth";
import { ADMIN_DASHBOARD_PATH } from "@/lib/admin-routes";
import { isAdmin } from "@/lib/auth/admin";

export async function GET(request: Request) {
  const session = await auth();
  const fromCart = new URL(request.url).searchParams.get("next") === "cart";
  const destination = session
    ? ((await isAdmin(session)) ? ADMIN_DASHBOARD_PATH : fromCart ? "/cart" : "/home")
    : fromCart ? "/login?next=cart" : "/login";

  return Response.redirect(new URL(destination, request.url));
}
