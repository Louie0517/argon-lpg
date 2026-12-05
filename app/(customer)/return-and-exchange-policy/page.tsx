import Link from "next/link";
import Footer from "@/components/footer/Footer";
import styles from "@/components/legal/LegalPage.module.css";

const shortcuts = [
  { href: "#return-eligibility", title: "Return eligibility", description: "Help with incorrect or defective orders.", icon: "bi-box-seam" },
  { href: "#cylinder-exchange", title: "Cylinder exchange", description: "Cylinder compatibility and deposit returns.", icon: "bi-arrow-repeat" },
  { href: "#request-help", title: "Request help", description: "How to contact us about your order.", icon: "bi-headset" },
];

const sections = [
  {
    id: "about-policy", title: "About this policy",
    paragraphs: ["This policy explains how Argon LPG Incorporation handles return, replacement, exchange, and refund concerns connected with purchases from our website. It should be read together with our Terms and Conditions.", "Nothing in this policy limits rights or remedies available under Philippine consumer protection laws. A blanket no-return or no-exchange rule does not remove remedies for defective or nonconforming goods."],
  },
  {
    id: "return-eligibility", title: "Return eligibility",
    paragraphs: ["Contact us if an order is incorrect, incomplete, damaged, defective, unsafe, or does not match the agreed description. We will assess the concern and explain the appropriate remedy available under applicable law."],
    bullets: ["An incorrect product or cylinder capacity was delivered.", "An item is missing from the confirmed order.", "A cylinder, seal, or supplied accessory has a suspected defect or damage.", "The delivered product does not conform to the confirmed order or an applicable warranty."],
  },
  {
    id: "report-concern", title: "Reporting an order concern",
    paragraphs: ["Please report a concern promptly so we can investigate and make suitable arrangements. This request for prompt reporting does not impose a shorter claim period than the law allows.", "Proof of purchase helps us identify the transaction. If your invoice is unavailable, contact us with other available order details. Supporting photographs may help, but do not take risks to obtain them or attempt to repair a cylinder yourself."],
    bullets: ["Your order reference, invoice, or other available transaction details.", "Your name, contact number, and delivery address.", "A description of the issue, including the product and when you noticed the concern."],
  },
  {
    id: "collection-replacement", title: "Collection and replacement",
    paragraphs: ["Contact us before bringing back an LPG cylinder so suitable collection or return arrangements can be discussed. Do not transport a cylinder with a suspected leak or safety defect yourself; seek appropriate assistance.", "Where replacement or refund is an applicable remedy, the return of the original goods will be arranged without cost to the customer where required by law. Replacement availability and arrangements will be communicated to you. Any alternative product requires your agreement."],
  },
  {
    id: "cylinder-exchange", title: "Cylinder exchange and deposits",
    paragraphs: ["A routine exchange of an empty cylinder is different from returning a defective product. Confirm the cylinder brand, capacity, valve connection, and exchange arrangement before ordering; compatibility should not be assumed.", "Cylinder exchanges, ownership arrangements, and eligible deposit refunds are subject to Republic Act No. 11592 and its applicable implementing rules. This policy does not authorize refusal of a cylinder deposit refund where the law requires it."],
    bullets: ["Tell us the brand and size of the cylinder you intend to exchange.", "Retain available cylinder deposit receipts, invoices, or loan records.", "Ask us to confirm applicable conditions and any charges before the exchange is agreed."],
  },
  {
    id: "refunds", title: "Refund arrangements",
    paragraphs: ["Where a refund is due, we will explain the amount, payment method, and expected processing date. Payment-provider processing time will be explained separately, without limiting applicable statutory rights or deadlines.", "Refund eligibility depends on the circumstances and applicable law. We do not require every customer to accept store credit instead of a refund where a monetary refund is legally due."],
  },
  {
    id: "change-of-mind", title: "Change of mind and order changes",
    paragraphs: ["A change of mind alone does not automatically entitle a customer to return a correctly supplied, nondefective product. Any additional return option expressly offered before purchase will be honored.", "Requests involving incorrect orders, defects, or nonconforming products remain subject to applicable consumer remedies. For cancellation or address changes before delivery, refer to the order-change provisions in our Terms and Conditions."],
  },
  {
    id: "complaints", title: "Complaints and follow-up",
    paragraphs: ["Keep a record of your request and contact us for progress updates. Under Section 24 of Republic Act No. 11967, an internal redress mechanism is deemed exhausted when a complaint remains unresolved after seven calendar days from filing. This is an escalation rule, not a guaranteed refund-processing period.", "This policy does not prevent you from seeking remedies through the appropriate government agency or other avenues available under law."],
  },
  {
    id: "request-help", title: "Request help",
    paragraphs: ["Contact our support team about an order concern, exchange, or refund. Include the information needed to locate the transaction without sending passwords or unnecessary identity documents.", "Support hours are 6:00 AM to 6:00 PM, Monday to Saturday. Website support is not an emergency response service."],
  },
];

export default function ReturnAndExchangePolicy() {
  return (
    <>
      <main className={`return-and-exchange-policy-page ${styles.page}`}>
        <header className={styles.hero}>
          <div className={`container ${styles.heroContent}`}>
            <div className={styles.heroRow}>
              <div>
                <h1 className={styles.pageTitle}>Return &amp; Exchange Policy</h1>
                <p className={styles.tagline}>Clear steps when your order needs attention.</p>
                <p className={styles.intro}>Learn how to report a product concern, arrange a cylinder exchange, or request a replacement or refund.</p>
                <p className={styles.date}>Last updated: <time dateTime="2026-11-20">20 November 2026</time></p>
              </div>
            </div>
          </div>
        </header>
        <div className={`container ${styles.content}`}>
          <nav className={styles.shortcuts} aria-label="Return and exchange topics">
            {shortcuts.map(({ href, title, description, icon }) => (
              <a key={href} href={href} className={styles.shortcut}>
                <i className={`bi ${icon} ${styles.cardIcon}`} aria-hidden="true" />
                <span><strong>{title}</strong><span className={styles.cardDescription}>{description}</span></span>
                <i className={`bi bi-chevron-right ${styles.chevron}`} aria-hidden="true" />
              </a>
            ))}
          </nav>
          <article className={`bg-white border rounded-3 p-4 p-md-5 ${styles.article}`} aria-label="Return and exchange policy details">
            {sections.map(({ id, title, paragraphs, bullets }, index) => (
              <section key={id} id={id} className={styles.section} aria-labelledby={`${id}-title`}>
                <h2 id={`${id}-title`} className={styles.sectionTitle}>
                  <span className={styles.number}>{String(index + 1).padStart(2, "0")}</span><span>{title}</span>
                </h2>
                {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {bullets && <ul>{bullets.map((item) => <li key={item}>{item}</li>)}</ul>}
                {id === "change-of-mind" && <Link className="link-primary" href="/terms-and-conditions#changes-cancellations">Read the order-change terms</Link>}
                {id === "request-help" && (
                  <>
                    <address className={styles.contact}>
                      <strong>Argon LPG Incorporation</strong>
                      <span>2781 Street 6, Santa Ana, Manila, 1009, Philippines</span>
                      <a href="mailto:argon.lpg.service@gmail.com?subject=Return%20or%20exchange%20request">argon.lpg.service@gmail.com</a>
                      <a href="tel:0288977777">8897-7777</a>
                    </address>
                    <div className="d-flex flex-wrap gap-3 mt-3">
                      <a className="btn btn-outline-primary" href="mailto:argon.lpg.service@gmail.com?subject=Return%20or%20exchange%20request">Contact support</a>
                      <Link className="btn btn-outline-primary" href="/privacy-policy">Privacy Policy</Link>
                    </div>
                  </>
                )}
              </section>
            ))}
          </article>
        </div>
      </main>
      <Footer />
    </>
  );
}