import Footer from "@/components/footer/Footer";
import type { ReactNode } from "react";
import styles from "../register/RegisterPage.module.css";

export default function LoginLayout({ children }: { children: ReactNode }) {
  return (
    <main>
      <div className="row g-0 min-vh-100">
        <div
          className="d-none d-lg-block col-lg-6"
          aria-hidden="true"
          style={{ background: "#034499 url('/registration.png') center / cover no-repeat" }}
        />
        <div className={`col-12 col-lg-6 d-flex align-items-center justify-content-center ${styles.formPanel}`}>
          <section className="w-100" style={{ maxWidth: "28rem" }} aria-labelledby="login-title">
            <h1 id="login-title" className={styles.title}>Sign in</h1>
            <p className="text-body-secondary mb-4">Access your Argon LPG account.</p>
            {children}
          </section>
        </div>
      </div>
      <Footer />
    </main>
  );
}
