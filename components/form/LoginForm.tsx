"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registrationLimits } from "@/lib/validation/registration";
import { login, loginWithPassword } from "./actions";
import styles from "./InquiryForm.module.css";

export default function LoginForm({ returnToCart }: { returnToCart: boolean }) {
  const [message, formAction, pending] = useActionState(loginWithPassword, "");

  return (
    <>
      <form action={formAction}>
        {returnToCart && <input type="hidden" name="next" value="cart" />}
        <div className="mb-3">
          <label htmlFor="login-email" className={`form-label ${styles.label}`}>Email address</label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            maxLength={registrationLimits.emailMax}
            placeholder="you@example.com"
            className="form-control py-2"
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="login-password" className={`form-label ${styles.label}`}>Password</label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            maxLength={registrationLimits.passwordMax}
            className="form-control py-2"
            required
          />
        </div>

        <div className="form-check mb-3">
          <input id="login-remember" name="remember" type="checkbox" className="form-check-input" />
          <label htmlFor="login-remember" className="form-check-label">Keep me signed in</label>
        </div>

        {message && <p role="alert" className="alert alert-danger py-2">{message}</p>}
        <button type="submit" className="btn btn-primary w-100" disabled={pending}>
          Sign in
        </button>
        <p className="mt-1 fs-6 mb-0 text-center">
        New to Argon LPG? <Link href="/register">Create an account</Link>
      </p>
      </form>

      <div className="d-flex align-items-center gap-3 my-3 text-body-secondary small">
        <hr className="flex-grow-1" />
        <span>or</span>
        <hr className="flex-grow-1" />
      </div>

      <form action={login} className="d-grid gap-2" aria-label="Social sign-in">
        <button type="submit" name="provider" value="google" className="btn btn-outline-primary py-2">
          <i className="bi bi-google me-2" aria-hidden="true" />
          Continue with Google
        </button>
        <button type="submit" name="provider" value="facebook" className="btn btn-outline-primary py-2">
          <i className="bi bi-facebook me-2" aria-hidden="true" />
          Continue with Facebook
        </button>
      </form>
    </>
  );
}
