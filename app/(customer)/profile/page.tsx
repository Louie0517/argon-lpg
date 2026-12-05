import Footer from "@/components/footer/Footer";
import ProfileForm from "@/components/form/ProfileForm";
import styles from "../register/RegisterPage.module.css";

export default function MyProfile() {
  return (
    <>
      <main className="container-fluid px-0">
        <div className={`row g-0 ${styles.layout}`}>
          <div
            className="d-none d-lg-block col-lg-6"
            role="img"
            aria-label="Argon LPG cylinders and a delivery truck"
            style={{ background: "#034499 url('/registration.png') center / cover no-repeat" }}
          />
          <div className={`col-12 col-lg-6 d-flex align-items-center justify-content-center pb-5 ${styles.formPanel}`}>
            <section className="w-100" style={{ maxWidth: "30rem" }} aria-labelledby="profile-title">
              <h1 id="profile-title" className={`${styles.title} mb-3`}>Personal Info</h1>
              <ProfileForm />
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
