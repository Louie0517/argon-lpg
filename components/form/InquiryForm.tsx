"use client";

import Link from "next/link";
import { useActionState } from "react";
import { submitInquiry } from "./submitInquiry";
import styles from "./InquiryForm.module.css";

type InquiryFormVariant = "contact" | "partnership";

type InquiryFormProps = {
  variant: InquiryFormVariant;
};

const formContent = {
  contact: {
    id: "contact-inquiry",
    title: "Send us a message",
    description: "Share the details below and our team will help with your question.",
    submitLabel: "Send message",
  },
  partnership: {
    id: "partnership-inquiry",
    title: "Partnership inquiry",
    description: "Tell us where you’re based and how you’d like to work with us.",
    submitLabel: "Send inquiry",
  },
} satisfies Record<InquiryFormVariant, {
  id: string;
  title: string;
  description: string;
  submitLabel: string;
}>;

function RequiredMark() {
  return <span className="text-danger" aria-hidden="true"> *</span>;
}

export default function InquiryForm({ variant }: InquiryFormProps) {
  const [result, submit, pending] = useActionState(submitInquiry, null);
  const content = formContent[variant];
  const isPartnership = variant === "partnership";

  return (
    <form
      className={styles.form}
      aria-labelledby={`${content.id}-title`}
      action={submit}
    >
      <input type="hidden" name="inquiryType" value={variant} />

      <header className={styles.header}>
        <h2 id={`${content.id}-title`}>{content.title}</h2>
        <p>{content.description}</p>
      </header>

      <fieldset className={styles.group}>
        <div className={styles.fields}>
          <div>
            <label htmlFor={`${content.id}-name`} className={styles.label}>
              Full name<RequiredMark />
            </label>
            <input
              id={`${content.id}-name`}
              name="fullName"
              type="text"
              placeholder="e.g. Mary Grace Cruz"
              className="form-control"
              autoComplete="name"
              required
              maxLength={100}
            />
          </div>

          <div>
            <label htmlFor={`${content.id}-email`} className={styles.label}>
              Email address<RequiredMark />
            </label>
            <input
              id={`${content.id}-email`}
              name="email"
              type="email"
              placeholder="e.g. name@gmail.com"
              className="form-control"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              maxLength={254}
            />
          </div>

          <div className={styles.fullWidth}>
            <label htmlFor={`${content.id}-phone`} className={styles.label}>
              Phone number <span>(optional)</span>
            </label>
            <input
              id={`${content.id}-phone`}
              name="phone"
              type="tel"
              placeholder="e.g. 0917-123-4567"
              className="form-control"
              autoComplete="tel"
              inputMode="tel"
              maxLength={30}
            />
          </div>
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <div className={styles.fields}>
          {isPartnership ? (
            <>
              <div>
                <label htmlFor={`${content.id}-interest`} className={styles.label}>
                  Partnership interest<RequiredMark />
                </label>
                <select id={`${content.id}-interest`} name="interest" className="form-select" defaultValue="" required>
                  <option value="" disabled>Choose a partnership type</option>
                  <option value="dealership">Dealership inquiry</option>
                  <option value="business-supply">Business supply</option>
                  <option value="other">Other partnership</option>
                </select>
              </div>

              <div>
                <label htmlFor={`${content.id}-location`} className={styles.label}>
                  City / municipality<RequiredMark />
                </label>
                <input
                  id={`${content.id}-location`}
                  name="city"
                  type="text"
                  placeholder="e.g. Quezon City"
                  className="form-control"
                  autoComplete="address-level2"
                  required
                  maxLength={100}
                />
              </div>

              <div className={styles.fullWidth}>
                <label htmlFor={`${content.id}-business`} className={styles.label}>
                  Business name <span>(optional)</span>
                </label>
                <input
                  id={`${content.id}-business`}
                  name="businessName"
                  type="text"
                  placeholder="Enter your business name, if any"
                  className="form-control"
                  autoComplete="organization"
                  maxLength={150}
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label htmlFor={`${content.id}-topic`} className={styles.label}>
                  Topic<RequiredMark />
                </label>
                <select id={`${content.id}-topic`} name="topic" className="form-select" defaultValue="" required>
                  <option value="" disabled>Choose a topic</option>
                  <option value="order">Order support</option>
                  <option value="delivery">Delivery question</option>
                  <option value="product">Product question</option>
                  <option value="branch">Branch information</option>
                  <option value="other">Other concern</option>
                </select>
              </div>

              <div>
                <label htmlFor={`${content.id}-reference`} className={styles.label}>
                  Order reference <span>(optional)</span>
                </label>
                <input
                  id={`${content.id}-reference`}
                  name="orderReference"
                  type="text"
                  placeholder="e.g. ARG-12345"
                  className="form-control"
                  maxLength={50}
                />
              </div>
            </>
          )}

          <div className={styles.fullWidth}>
            <label htmlFor={`${content.id}-message`} className={styles.label}>
              {isPartnership ? "How can we work together?" : "How can we help?"}
              {!isPartnership && <RequiredMark />}
              {isPartnership && <span> (optional)</span>}
            </label>
            <textarea
              id={`${content.id}-message`}
              name="message"
              placeholder={isPartnership
                ? "Tell us briefly about your business, LPG needs, or partnership goals..."
                : "Describe your question or concern..."}
              className="form-control"
              rows={5}
              required={!isPartnership}
              maxLength={2000}
            />
          </div>
        </div>
      </fieldset>

      <footer className={styles.actions}>
        <p className={styles.privacy}>
          Read our <Link href="/privacy-policy">Privacy Policy</Link> to learn how inquiry information is handled.
        </p>
        <button type="submit" className={`btn btn-primary ${styles.submit}`} disabled={pending}>
          {pending ? "Sending…" : content.submitLabel}
          <i className="bi bi-arrow-right ms-2" aria-hidden="true" />
        </button>
        {result && <p className={result.ok ? styles.reviewStatus : "text-danger"} role={result.ok ? "status" : "alert"}>{result.message}</p>}
      </footer>
    </form>
  );
}
