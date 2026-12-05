import RegisterForm from "@/components/form/RegisterForm";
import Footer from "@/components/footer/Footer";
import styles from "./RegisterPage.module.css";
const registrationBackground = "registration.png";

export default function Register(){
    return(
        <main className="container-fluid px-0">
            <div className="row g-0" style={{ minHeight: "100vh" }}>
                <div
                    className="d-none d-lg-block col-lg-6"
                    role="img"
                    aria-label="Order LPG online. Create an Argon LPG account to order for delivery."
                    style={{ background: `#034499 url('${registrationBackground}') center / cover no-repeat` }}
                />
                <div className={`col-12 col-lg-6 d-flex align-items-center pb-4 ${styles.formPanel}`} >
                    <div className="w-100 mx-auto" style={{ maxWidth: "30rem" }}>
                        <h1 className={`${styles.title} mb-3`}>
                        Let&apos;s get started
                        </h1>
                        <RegisterForm />
                    </div>
                </div>
            </div>
            <Footer/>
        </main>
    )
}
