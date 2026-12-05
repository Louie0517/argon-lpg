"use server";

import { cookies } from "next/headers";
import { AuthError } from "next-auth";
import { signIn } from "@/auth";

export async function login(form: FormData) {
  const provider = form.get("provider");
  if (provider !== "google" && provider !== "facebook") {
    throw new Error("Unsupported sign-in provider");
  }

  await setRememberLogin(form.get("remember") === "on");
  await signIn(provider, { redirectTo: "/home" });
}

export async function loginWithPassword(_previousMessage: string, form: FormData) {
  const email = form.get("email");
  const password = form.get("password");
  if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
    return "Enter your email and password.";
  }

  await setRememberLogin(form.get("remember") === "on");

  try {
    const redirectTo = form.get("next") === "cart" ? "/account/continue?next=cart" : "/account/continue";
    await signIn("credentials", { email, password, redirectTo });
    return "";
  } catch (error) {
    if (!(error instanceof AuthError)) throw error;
    return error.type === "CredentialsSignin"
      ? "Email or password is incorrect."
      : "Sign-in is temporarily unavailable. Try again.";
  }
}

async function setRememberLogin(remember: boolean) {
  (await cookies()).set("remember_login", remember ? "1" : "0", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(remember ? { maxAge: 30 * 24 * 60 * 60 } : {}),
  });
}
