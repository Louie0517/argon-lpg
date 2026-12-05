import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import Facebook from "next-auth/providers/facebook";
import { cookies } from "next/headers";
import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import { registrationLimits } from "@/lib/validation/registration";

declare module "next-auth" {
  interface Session {
    databaseUserId?: string;
  }
}

interface PasswordAccount extends RowDataPacket {
  id: number;
  full_name: string;
  email: string;
  password: string | null;
}

const passwordCredentials = Credentials({
  name: "Email and password",
  credentials: {
    email: { label: "Email", type: "email" },
    password: { label: "Password", type: "password" },
  },
  async authorize({ email, password }) {
    if (typeof email !== "string" || typeof password !== "string") return null;

    const normalizedEmail = email.trim().toLowerCase();
    if (
      !normalizedEmail || normalizedEmail.length > registrationLimits.emailMax ||
      !password || password.length > registrationLimits.passwordMax
    ) return null;

    const [rows] = await db.execute<PasswordAccount[]>(
      "SELECT id, full_name, email, password FROM users WHERE email = ? AND role IN ('CUSTOMER', 'ADMIN') LIMIT 1",
      [normalizedEmail],
    );
    const account = rows[0];
    if (!account?.password || !(await verifyPassword(password, account.password))) return null;

    return { id: String(account.id), name: account.full_name, email: account.email };
  },
});

export const { handlers, auth, signIn, signOut } = NextAuth(async () => {
  const remember = (await cookies()).get("remember_login")?.value === "1";
  const maxAge = remember ? 30 * 24 * 60 * 60 : 8 * 60 * 60;

  return {
    providers: [Google, Facebook, passwordCredentials],
    pages: { signIn: "/login" },
    session: { strategy: "jwt", maxAge },
    callbacks: {
      jwt({ token, account, user }) {
        if (account) {
          token.loginExpiresAt = Date.now() + maxAge * 1000;
          token.databaseUserId = account.provider === "credentials" ? user.id : undefined;
        }

        if (
          typeof token.loginExpiresAt === "number" &&
          Date.now() >= token.loginExpiresAt
        ) {
          return null;
        }

        return token;
      },
      session({ session, token }) {
        if (typeof token.databaseUserId === "string") {
          session.databaseUserId = token.databaseUserId;
        }
        return session;
      },
    },
  };
});
