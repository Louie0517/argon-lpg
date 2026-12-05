
import Footer from "@/components/footer/Footer";
import styles from "@/components/legal/LegalPage.module.css";

const shortcuts = [
  { href: "#order-information", title: "Order Information", description: "What we collect from your orders.", icon: "bi-receipt" },
  { href: "#delivery-details", title: "Delivery details", description: "How we use your delivery information.", icon: "bi-geo-alt" },
  { href: "#your-choices", title: "Your choices", description: "Options you have for your information.", icon: "bi-sliders" },
];

const sections = [
  {
    id: "order-information", title: "Order information",
    paragraphs: ["This notice covers personal information you provide when you contact Argon LPG, create an account, or place an order. The information involved depends on the service you use."],
    bullets: ["Name, email address, and telephone number.", "Products requested, order references, and customer support correspondence.", "Account details and payment transaction references where applicable."],
  },
  {
    id: "delivery-details", title: "Delivery details",
    paragraphs: ["Your delivery address, contact number, and delivery instructions help us confirm coverage, arrange delivery, and contact the recipient about the order. Provide only the information needed to locate and complete the delivery.", "When you search for a place in the branch finder, the search text is used to find matching locations. Avoid entering unrelated personal information in location searches."],
  },
  {
    id: "how-we-use-information", title: "How we use your information",
    paragraphs: ["Personal information is used for purposes connected with the service you request, including confirming orders, coordinating delivery, handling payment queries, responding to support requests, and maintaining records required by law.", "The applicable lawful basis depends on the purpose, including steps to enter into or perform a contract, legal obligations, or consent where required. Optional marketing requires a separate choice; reading this page does not subscribe you to promotions."],
  },
  {
    id: "sharing", title: "Sharing and service providers",
    paragraphs: ["Order fulfilment may involve authorized staff, delivery personnel, payment services, and website service providers. Information disclosed should be relevant to the task they perform. Information may also need to be disclosed where required by law.", "The branch finder uses Geoapify location services and OpenStreetMap map tiles. Location requests and map connections involve third-party services with their own privacy practices."],
  },
  {
    id: "retention-security", title: "Retention and security",
    paragraphs: ["Personal information should be retained only for the purposes for which it was collected, applicable legal recordkeeping requirements, and the establishment or defence of legal claims. Retention may differ between order records, support correspondence, and account information.", "Appropriate organizational, physical, and technical safeguards are required to protect personal information. Contact us for details about the retention period applicable to your records or concerns about their handling."],
  },
  {
    id: "your-choices", title: "Your choices and privacy rights",
    paragraphs: ["Under Philippine data privacy law, your rights may include the following, subject to applicable requirements and limitations:"],
    bullets: ["Be informed about the processing of your personal information.", "Request access to your information and correction of inaccurate details.", "Object to processing or withdraw consent where consent is the lawful basis.", "Request erasure or blocking, or data portability, where applicable.", "Raise a concern with us or file a complaint with the National Privacy Commission."],
  },
  {
    id: "cookies-maps", title: "Cookies and map services",
    paragraphs: ["Browser storage and cookies may be used by website features and third-party services. You can review browser settings to manage or remove stored information; restricting storage may affect features that depend on it.", "Map services receive the connection information needed to serve maps and location results. A location search is separate from providing a confirmed delivery address for an order."],
  },
  {
    id: "privacy-contact", title: "Contact us",
    paragraphs: ["For questions about your information or to make a privacy request, contact Argon LPG Incorporation using the details below. Describe the request without sending passwords or unnecessary identity documents. Proportionate identity verification may be needed before access to personal records can be provided.", "Any material updates to this notice will be reflected in the revision date above."],
  },
];

export default function PrivacyPolicy() {
  return (
    <>
      <main className={`privacy-policy-page ${styles.page}`}>
        <header className={styles.hero}>
          <div className={`container ${styles.heroContent}`}>
            <div className={styles.heroRow}>
              <div>
                <h1 className={styles.pageTitle}>Privacy Policy</h1>
                <p className={styles.tagline}>Your information, handled with care.</p>
                <p className={styles.intro}>Learn how we collect, use, and protect your information when you order from Argon LPG.</p>
                <p className={styles.date}>Last updated: <time dateTime="2026-11-20">20 November 2026</time></p>
              </div>
            </div>
          </div>
        </header>
        <div className={`container ${styles.content}`}>
          <nav className={styles.shortcuts} aria-label="Privacy topics">
            {shortcuts.map(({ href, title, description, icon }) => (
              <a key={href} href={href} className={styles.shortcut}>
                <i className={`bi ${icon} ${styles.cardIcon}`} aria-hidden="true" />
                <span><strong>{title}</strong><span className={styles.cardDescription}>{description}</span></span>
                <i className={`bi bi-chevron-right ${styles.chevron}`} aria-hidden="true" />
              </a>
            ))}
          </nav>
          <article className={`bg-white border rounded-3 p-4 p-md-5 ${styles.article}`} aria-label="Privacy policy details">
            {sections.map(({ id, title, paragraphs, bullets }, index) => (
              <section key={id} id={id} className={styles.section} aria-labelledby={`${id}-title`}>
                <h2 id={`${id}-title`} className={styles.sectionTitle}>
                  <span className={styles.number}>{String(index + 1).padStart(2, "0")}</span>
                  <span>{title}</span>
                </h2>
                {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {bullets && <ul>{bullets.map((item) => <li key={item}>{item}</li>)}</ul>}
                {id === "your-choices" && (
                  <a className="btn btn-outline-primary mt-2" href="mailto:argon.lpg.service@gmail.com?subject=Privacy%20request">Make a privacy request <i className="bi bi-arrow-up-right ms-1" aria-hidden="true" /></a>
                )}
                {id === "privacy-contact" && (
                  <address className={styles.contact}>
                    <strong>Argon LPG Incorporation</strong>
                    <span>2781 Street 6, Santa Ana, Manila, 1009, Philippines</span>
                    <a href="mailto:argon.lpg.service@gmail.com">argon.lpg.service@gmail.com</a>
                    <a href="tel:0288977777">8897-7777</a>
                  </address>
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