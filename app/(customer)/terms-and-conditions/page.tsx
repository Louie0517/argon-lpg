import Link from "next/link";
import styles from "@/components/legal/LegalPage.module.css";
import Footer from "@/components/footer/Footer";

const terms = [
  {
    id: "about-terms", title: "About These Terms",
    paragraphs: [
      "These terms apply to purchases made through the Argon LPG website. Additional product, delivery, or promotional conditions will be disclosed before you confirm an order.",
      "Nothing in these terms removes or limits rights and remedies available to customers under applicable Philippine law.",
    ],
  },
  {
    id: "customer-accounts", title: "Customer Information and Accounts",
    paragraphs: [
      "Provide accurate information when creating an account or placing an order, including your name, contact number, delivery address, and any relevant delivery instructions.",
      "If you create an account, keep your login details secure. Contact us promptly if you suspect unauthorized access or an order you did not place.",
    ],
  },
  {
    id: "products-availability", title: "Products and Availability",
    bullets: [
      "Cylinder capacity, net LPG content, and product specifications.",
      "Whether the purchase includes a new cylinder, a refill, or an exchange.",
      "Any cylinder deposit, delivery fee, and other charges included in the total.",
    ],
    paragraphs: [
      "Review the product description, LPG capacity, cylinder specifications, and included items before ordering.",
      "A refill, cylinder exchange, and new-cylinder purchase may include different products or charges. The applicable arrangement will be identified before order confirmation.",
      "If an ordered product becomes unavailable, we will contact you about available options. We will not substitute a different product without your agreement.",
    ],
  },
  {
    id: "prices-charges", title: "Prices and Charges",
    paragraphs: [
      "Prices are displayed in Philippine pesos. Your order summary will identify the product price, applicable taxes, delivery fees, cylinder charges or deposits, and any other charges before you confirm your purchase.",
      "Price changes apply to future orders. We will not change the agreed total of a confirmed order without your agreement.",
      "If a pricing error prevents us from fulfilling an order, we will explain the issue and offer you the choice of proceeding at the corrected price or cancelling with reimbursement of any payment collected.",
    ],
  },
  {
    id: "orders-payment", title: "Orders and Payment",
    paragraphs: [
      "Submitting an order sends a purchase request to Argon LPG. An automated acknowledgment confirms receipt of the request and does not, by itself, confirm acceptance.",
      "Your order is accepted when Argon LPG expressly confirms the products, total price, and delivery arrangements through the contact details you provided. An acknowledgment of receipt alone is not acceptance.",
      "Available payment methods, payment instructions, and any payment deadline will be disclosed before you confirm an order. Follow only payment instructions issued through our official contact channels.",
      "If we cannot accept an order after collecting payment, we will arrange a refund and inform you of its expected processing time.",
    ],
  },
  {
    id: "delivery", title: "Delivery",
    paragraphs: [
      "Delivery coverage is confirmed for your specific address before an order is accepted. A nearby map location does not, by itself, guarantee delivery availability.",
      "Delivery fees and estimated arrival times will be communicated before order confirmation. We will notify you of material delays and explain the available arrangements.",
      "Please ensure an authorized recipient is available and that delivery staff can safely access the agreed delivery location.",
      "If delivery cannot be completed, we will contact you to discuss the next steps. Any applicable redelivery charge must have been disclosed before ordering and must comply with applicable law.",
    ],
  },
  {
    id: "changes-cancellations", title: "Order Changes and Cancellations",
    paragraphs: [
      "Contact us promptly to request a change or cancellation, quoting your order reference.",
      "Cancellation requests are assessed according to the order status, the terms disclosed before confirmation, and applicable law. For confirmed orders already in transit, the restrictions and exceptions under Section 19 of Republic Act No. 11967 apply. Any proposed cancellation or redelivery charge must have been disclosed in advance and must be lawful.",
      "These arrangements do not limit your rights when products are defective, incorrect, undelivered, or otherwise fail to meet the agreed order.",
    ],
  },
  {
    id: "returns-refunds", title: "Returns, Replacements and Refunds",
    bullets: [
      "Include your order reference, contact details, and a description of the issue.",
      "Share reasonably available supporting information requested to assess the concern.",
      "Contact us to arrange collection or replacement of a cylinder with a suspected defect; do not attempt to repair it yourself.",
    ],
    paragraphs: [
      "Contact us if you receive an incorrect, damaged, defective, or incomplete order, or if your order is not delivered.",
      "Provide your order reference and a description of the concern. We may request reasonable supporting information to help assess and resolve it.",
      "Where applicable, we will arrange an appropriate remedy, including replacement, refund, or another remedy available under Philippine law. Returns associated with an eligible replacement or refund will be arranged without cost to the customer where required by law.",
      "For an approved refund, we will confirm the refund amount, method, and expected processing date with you. Payment-provider processing times will be explained separately. These arrangements do not extend any deadline or reduce any remedy required by applicable law.",
      "A change of mind alone does not automatically entitle a customer to return a correctly supplied, nondefective product. Any additional return option expressly offered before purchase will be honored. This does not affect remedies for defective, unsafe, incorrect, or otherwise nonconforming products.",
    ],
  },
  {
    id: "cylinder-exchanges", title: "Cylinders, Exchanges and Deposits",
    bullets: [
      "Confirm the cylinder brand, size, and applicable exchange arrangement before ordering.",
      "Retain your invoice and any cylinder deposit or loan documentation.",
      "Ask our staff about damaged cylinders, missing seals, or unclear cylinder markings before use.",
    ],
    paragraphs: [
      "Before ordering, confirm whether you are purchasing a new cylinder, requesting a refill, or exchanging an eligible cylinder.",
      "Cylinder ownership arrangements, deposits, exchange conditions, and deposit-return procedures will be disclosed before purchase. Cylinder exchanges and deposit refunds must follow Republic Act No. 11592 and applicable implementing rules; these terms do not authorize refusal of a deposit refund where the law requires it.",
      "Contact us before ordering if you are unsure whether your cylinder or regulator is compatible. Do not assume that all brands, valves, regulators, or appliances are interchangeable.",
    ],
  },
  {
    id: "product-safety", title: "Product Safety",
    paragraphs: [
      "Follow the cylinder and appliance manufacturer's instructions and the safety guidance provided with your order.",
      "Do not tamper with cylinders, valves, seals, or other LPG equipment. Ask an appropriately qualified service provider to assess installation or compatibility concerns.",
      "Report suspected defects or safety concerns promptly. Our website contact form and order tracker are not emergency response services.",
      "Customer responsibilities do not remove Argon LPG's obligations concerning product safety, lawful supply, and applicable consumer protections.",
    ],
  },
  {
    id: "privacy", title: "Privacy",
    paragraphs: [
      "Our separate Privacy Notice explains how we collect, use, retain, protect, and share personal information associated with accounts, orders, payments, and deliveries.",
      "Personal information will be handled for disclosed purposes and in accordance with applicable data protection requirements. Any optional marketing subscription will be presented separately from acceptance of these terms.",
    ],
  },
  {
    id: "website-use", title: "Website Use",
    paragraphs: [
      "You must not use the website to submit fraudulent orders, impersonate another person, interfere with its operation, or attempt unauthorized access to accounts or systems.",
      "We may restrict access where reasonably necessary to address misuse or protect website security. Such restrictions will not remove obligations relating to existing orders, eligible refunds, or complaints.",
    ],
  },
  {
    id: "complaints-disputes", title: "Complaints and Disputes",
    paragraphs: [
      "Please contact us first so we can investigate an order or service concern.",
      "Submit complaints through the email address or telephone number listed below and retain a record of your submission. Under Section 24 of Republic Act No. 11967, the internal redress mechanism is deemed exhausted if the complaint remains unresolved after seven calendar days from filing. This is an escalation rule, not a guaranteed refund-processing period, and does not restrict any other remedy available under law.",
      "These terms are governed by Philippine law. Nothing prevents customers from approaching the appropriate government agency or pursuing other remedies available under law.",
    ],
  },
  {
    id: "terms-updates", title: "Updates to These Terms",
    paragraphs: [
      "We may update these terms to reflect changes in our services, operations, or applicable requirements. The current version and effective date will be displayed on this page.",
      "Changes will apply prospectively and will not retrospectively alter confirmed orders without your agreement or a legal requirement.",
    ],
  },
  {
    id: "contact-us", title: "Contact Us",
    paragraphs: ["For questions about these terms or your order, contact:"],
  },
];

const contactDetails = [
  { label: "Business name", value: "Argon LPG Incorporation" },
  { label: "Business address", value: "2781 Street 6, Santa Ana, Manila, 1009, Philippines" },
  { label: "Email", value: "argon.lpg.service@gmail.com" },
  { label: "Telephone", value: "8897-7777" },
  { label: "Support hours", value: "6:00 AM to 6:00 PM. Monday - Saturday" },
];

const shortcuts = [
  { href: "#orders-payment", title: "Orders & payment", description: "Order confirmation, prices, and payment.", icon: "bi-receipt" },
  { href: "#delivery", title: "Delivery details", description: "Coverage, delivery times, and charges.", icon: "bi-truck" },
  { href: "#returns-refunds", title: "Returns & refunds", description: "Your options when an order needs attention.", icon: "bi-arrow-repeat" },
];

export default function TermsAndConditions() {
  return (
    <>
      <main className={`terms-and-conditions-page ${styles.page}`}>
        <header className={styles.hero}>
          <div className={`container ${styles.heroContent}`}>
            <div className={styles.heroRow}>
              <div>
                <h1 className={styles.pageTitle}>Terms &amp; Conditions</h1>
                <p className={styles.tagline}>Clear terms for every order.</p>
                <p className={styles.intro}>Please read these terms before placing an order. Learn how Argon LPG handles purchases, deliveries, and customer concerns.</p>
                <p className={styles.date}>Effective date: <time dateTime="2026-11-20">20 November 2026</time></p>
                <p className={`${styles.date} mt-1`}>Website operator: Argon LPG Incorporation</p>
              </div>
            </div>
          </div>
        </header>
        <div className={`container ${styles.content}`}>
          <nav className={styles.shortcuts} aria-label="Terms topics">
            {shortcuts.map(({ href, title, description, icon }) => (
              <a key={href} href={href} className={styles.shortcut}>
                <i className={`bi ${icon} ${styles.cardIcon}`} aria-hidden="true" />
                <span><strong>{title}</strong><span className={styles.cardDescription}>{description}</span></span>
                <i className={`bi bi-chevron-right ${styles.chevron}`} aria-hidden="true" />
              </a>
            ))}
          </nav>
          <article className={`bg-white border rounded-3 p-4 p-md-5 ${styles.article}`} aria-label="Terms and conditions details">
            {terms.map(({ id, title, paragraphs, bullets }, index) => (
              <section key={id} id={id} className={styles.section} aria-labelledby={`${id}-title`}>
                <h2 id={`${id}-title`} className={styles.sectionTitle}>
                  <span className={styles.number}>{String(index + 1).padStart(2, "0")}</span>
                  <span>{title}</span>
                </h2>
                {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {bullets && <ul>{bullets.map((item) => <li key={item}>{item}</li>)}</ul>}
                {id === "returns-refunds" && <Link className="link-primary" href="/return-and-exchange-policy">Read the Return &amp; Exchange Policy</Link>}
                {id === "contact-us" && (
                  <dl className="mb-0">
                    {contactDetails.map(({ label, value }) => (
                      <div key={label} className="mb-2">
                        <dt className="d-inline">{label}: </dt>
                        <dd className="d-inline ms-1">{value}</dd>
                      </div>
                    ))}
                  </dl>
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