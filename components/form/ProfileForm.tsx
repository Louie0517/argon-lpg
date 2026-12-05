"use client";

import styles from "./InquiryForm.module.css";

const profileFields = [
  { name: "fullName", label: "Full name", type: "text", autoComplete: "name", value: "Maria Santos" },
  { name: "email", label: "Email address", type: "email", autoComplete: "email", value: "maria@example.com", readOnly: true },
  { name: "mobileNumber", label: "Mobile number", type: "tel", autoComplete: "tel", value: "0917 000 0000" },
  { name: "deliveryAddress", label: "Delivery address", type: "text", autoComplete: "street-address", value: "12 Sample Street, Quezon City" },
];

export default function ProfileForm() {
  return (
    <form method="post" onSubmit={(event) => event.preventDefault()}>
      {profileFields.map(({ name, label, type, autoComplete, value, readOnly }) => (
        <div key={name} className="mb-3">
          <label htmlFor={`profile-${name}`} className={styles.label}>{label}</label>
          <input
            id={`profile-${name}`}
            name={name}
            type={type}
            autoComplete={autoComplete}
            className={readOnly ? "form-control bg-light" : "form-control"}
            defaultValue={value}
            readOnly={readOnly}
          />
        </div>
      ))}
      <p id="profile-preview-note" className="visually-hidden">
        Preview with sample details. Saving is unavailable until account sign-in is connected.
      </p>
      <button
        type="submit"
        className={`btn btn-primary w-100 ${styles.submit}`}
        aria-describedby="profile-preview-note"
        disabled
      >
      Apply changes
      </button>
    </form>
  );
}
