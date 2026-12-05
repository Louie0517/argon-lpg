"use client";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { login } from "./actions";
import styles from "./InquiryForm.module.css";
import { type FormEvent, useState } from "react";
import { registrationLimits } from "@/lib/validation/registration";

export const registerFields = [
  { name: "fullName", label: "Full name", type: "text", autoComplete: "name", placeholder: "e.g. Mary Grace Cruz", maxLength:registrationLimits.fullnameMax },
  { name: "email", label: "Email", type: "email", autoComplete: "email", placeholder: "e.g. name@gmail.com", maxLength: registrationLimits.emailMax},
  { name: "password", label: "Password", type: "password", autoComplete: "new-password", placeholder: "Enter your password", minLength:registrationLimits.passwordMin ,maxLength:registrationLimits.passwordMax},
] as const;

export const socialProviders = [
  { id: "google", label: "Continue with Google", icon: "bi-google" },
  { id: "facebook", label: "Continue with Facebook", icon: "bi-facebook" },
] as const;


export default function RegisterForm() {
    const router = useRouter();
    const [message, setMessage] = useState("");

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        
        const form = event.currentTarget;
        const data = Object.fromEntries(new FormData(event.currentTarget));

        try{
            const response = await fetch("/api/register", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(data),
            });
            switch (response.status) {
                case 201: {
                    form.reset();
                    const result = await signIn("credentials", {
                        email: data.email,
                        password: data.password,
                        redirect: false,
                        redirectTo: "/home",
                    }).catch(() => undefined);

                    if (result?.ok && !result.error) {
                        router.replace("/home");
                        router.refresh();
                        return;
                    }

                    setMessage("Your account was created. Use the sign-in link to continue.");
                    break;
                }
                case 400: {
                    const result = await response.json().catch(() => null);
                    setMessage(typeof result?.message === "string"
                        ? result.message
                        : "Check your name, email, and password, then try again.");
                    break;
                }
                case 409:
                    setMessage("An account already exists with that email.");
                    break;
                default:
                    setMessage("Registration failed. Please try again.");
            }
    } catch {
        setMessage("Could not reach the server. Try again.");
        }  
    }
    return (
        <div>
            <form method="post" onSubmit={handleSubmit}>
            <fieldset className="mb-3" >
                {registerFields.map((field) => {
                    const { name, label, type, autoComplete, placeholder, maxLength } = field;
                    return (
                <div className="mb-2" key={name}>
                    <label htmlFor={name} className={styles.label}>
                    {label}
                    </label>
                    <input
                   
                    id={name}
                    name={name}
                    type={type}
                    autoComplete={autoComplete}
                    placeholder={placeholder}
                    minLength={"minLength" in field ? field.minLength : undefined}
                    maxLength={maxLength}
                    className="form-control"
                    required
                    aria-describedby={name === "password" ? "registration-password-help" : undefined}
                    />
                    {name === "password" && (
                        <div className="form-text" id="registration-password-help">
                            Use {registrationLimits.passwordMin}–{registrationLimits.passwordMax} characters.
                        </div>
                    )}
                </div>
                    );
                })}
                <div className="form-check pb-1">
                    <input className="form-check-input" type="checkbox" id="remember-login" name="remember" />
                    <label className="form-check-label" htmlFor="remember-login">Keep me signed in</label>
                </div>
                <div className="button py-2">
                    <button type="submit" className="btn btn-primary w-100">
                    Get Started
                    </button>
                </div>
                <div className="text-centerer">
                    <p>
                        Already have an account?{" "}
                        <Link href="/login">Sign in</Link>
                    </p>
                </div>
                 
            </fieldset>

                <div role="status">{message}</div>
            </form>
            <form action={login} aria-label="Social sign-in">
               
                <div className="row gy-2 gx-0 mx-0">
                        {socialProviders.map(({ id, label, icon }, inx) => (
                            <div key={id} className={`col-12 col-md-6 px-0  ${inx  === 0 ? "pe-md-1":"ps-md-1"}`}>
                            <button
                                type="submit"
                                name="provider"
                                value={id}
                                className="btn btn-outline-primary w-100 h-100 d-flex align-items-center justify-content-center gap-2"
                            >
                                <i className={`bi ${icon} flex-shrink-0`} aria-hidden="true" />
                                <span >{label}</span>
                            </button>
                        </div>
                        ))}
                </div>
            </form>
        </div>
    )
}
