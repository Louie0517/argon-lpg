import "server-only";
import { redirect } from "next/navigation";
import type { Session } from "next-auth";
import type { RowDataPacket } from "mysql2";
import { auth, signOut } from "@/auth";
import { db } from "@/lib/db";

export async function isAdmin(session: Session | null): Promise<boolean> {
  if (!session?.databaseUserId) return false;

  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT id FROM users WHERE id = ? AND role = 'ADMIN' LIMIT 1",
    [session.databaseUserId],
  );
  return rows.length > 0;
}

export async function requireAdmin() {
  const session = await auth();
  if (!session) redirect("/login");
  if (!(await isAdmin(session))) redirect("/home");
  return session;
}

export async function signOutAdmin() {
  "use server";
  await signOut({ redirectTo: "/login" });
}
