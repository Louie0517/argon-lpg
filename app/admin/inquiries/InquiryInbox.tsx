"use client";

import { useState } from "react";
import type { getInquiries } from "@/lib/admin/operations";
import { updateInquiry } from "@/lib/admin/operation-actions";
import theme from "../AdminTheme.module.css";
import OperationForm from "../operations/OperationForm";
import styles from "./InquiryInbox.module.css";

type Inquiry = Awaited<ReturnType<typeof getInquiries>>[number];

const statuses = {
  NEW: { label: "New", color: theme.warning, icon: "bi-envelope" },
  IN_REVIEW: { label: "In review", color: theme.active, icon: "bi-chat-dots" },
  CLOSED: { label: "Closed", color: theme.success, icon: "bi-check2-circle" },
} as const;
const filters = [{ value: "", label: "All inquiries", icon: "bi-inbox" },
  ...Object.entries(statuses).map(([value, { label, icon }]) => ({ value, label, icon }))];
const typeLabel = (type: string) => type === "PARTNERSHIP" ? "Partnership" : "Contact";

export default function InquiryInbox({ inquiries }: { inquiries: Inquiry[] }) {
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const filtered = inquiries.filter((inquiry) =>
    (!status || inquiry.status === status) &&
    (!type || typeLabel(inquiry.inquiry_type) === type) &&
    (!query || [inquiry.full_name, inquiry.email, inquiry.business_name, inquiry.topic, inquiry.order_reference]
      .some((value) => value?.toLowerCase().includes(query))),
  );

  return (
    <>
      <div className={styles.metrics} role="group" aria-label="Filter inquiries by status">
        {filters.map(({ value, label, icon }) => (
          <button type="button" className={`${theme.panel} ${styles.metric}`} key={value}
            aria-pressed={status === value} onClick={() => setStatus(value)}>
            <i className={`bi ${icon}`} aria-hidden="true" />
            <span>{label}</span>
            <strong>{value ? inquiries.filter((inquiry) => inquiry.status === value).length : inquiries.length}</strong>
          </button>
        ))}
      </div>
      <section className={`${theme.panel} ${styles.inbox}`} aria-labelledby="inquiry-inbox-title">
        <header className={styles.toolbar}>
          <div>
            <h2 id="inquiry-inbox-title">Inbox</h2>
            <p aria-live="polite">{filtered.length} {filtered.length === 1 ? "inquiry" : "inquiries"}</p>
          </div>
          <div className={styles.filters}>
            <label>
              <span className="visually-hidden">Search inquiries</span>
              <input type="search" className="form-control" placeholder="Name, email, topic, or order ID"
                value={search} onChange={(event) => setSearch(event.target.value)} />
            </label>
            <label>
              <span className="visually-hidden">Inquiry type</span>
              <select className="form-select" value={type} onChange={(event) => setType(event.target.value)}>
                <option value="">All types</option>
                <option value="Contact">Contact</option>
                <option value="Partnership">Partnership</option>
              </select>
            </label>
          </div>
        </header>
        {filtered.map((inquiry) => <InquiryRow key={inquiry.id} inquiry={inquiry} />)}
        {!filtered.length && (
          <p className={styles.empty}>{inquiries.length ? "No inquiries match your filters." : "Messages from Contact Us and Partner with Us will appear here."}</p>
        )}
      </section>
    </>
  );
}

function InquiryRow({ inquiry }: { inquiry: Inquiry }) {
  const status = statuses[inquiry.status as keyof typeof statuses];
  const partnership = inquiry.inquiry_type === "PARTNERSHIP";
  const subject = (partnership ? inquiry.business_name || inquiry.partnership_interest : inquiry.topic) || typeLabel(inquiry.inquiry_type);
  const fields = [
    ["Email", <a key="email" href={`mailto:${encodeURIComponent(inquiry.email)}`}>{inquiry.email}</a>],
    ["Phone", inquiry.phone_number],
    ["Order reference", inquiry.order_reference],
    ["Business", inquiry.business_name],
    ["City", inquiry.city],
    ["Partnership interest", inquiry.partnership_interest],
  ] as const;

  return (
    <details className={styles.entry}>
      <summary className={styles.row}>
        <span className={styles.sender}>
          <strong>{inquiry.full_name}</strong>
          <span>{subject}</span>
        </span>
        <span className={styles.type}>{typeLabel(inquiry.inquiry_type)}</span>
        <span className={styles.date}>
          <span className={styles.mobileType}>{typeLabel(inquiry.inquiry_type)} · </span>{inquiry.received}
        </span>
        <span className={`${theme.status} ${status?.color ?? ""}`}>{status?.label ?? "Unassigned"}</span>
        <i className="bi bi-chevron-down" aria-hidden="true" />
      </summary>
      <div className={styles.detail}>
        <div>
          <dl className={styles.contact}>
            {fields.map(([label, value]) => value && <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          {inquiry.message && <p className={styles.message}>{inquiry.message}</p>}
        </div>
        <div className={styles.review}>
          <OperationForm action={updateInquiry} label="Save status">
            <input type="hidden" name="id" value={inquiry.id} />
            <input type="hidden" name="current" value={inquiry.status} />
            <label>Inquiry status
              <select className="form-select" name="status" defaultValue={inquiry.status} key={inquiry.status}>
                {Object.entries(statuses).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </OperationForm>
        </div>
      </div>
    </details>
  );
}
