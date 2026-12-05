import Footer from "@/components/footer/Footer";
import InquiryForm from "@/components/form/InquiryForm";
import IllustrationCard from "@/components/IllustrationCard";
import legalStyles from "@/components/legal/LegalPage.module.css";
import styles from "./ContactUs.module.css";
import Image from "next/image";
import Link from "next/link";

const contactCards = [
  {
    id: "phone",
    title: "Call us now",
    imageAlt: "Customer support representatives assisting by telephone.",
    description: "Speak with our customer care team about LPG products, orders, and delivery concerns.",
    value: "8897-7777",
    href: "tel:0288977777",
  },
  {
    id: "email",
    title: "Email us now",
    imageAlt: "Customer sending an online message to Argon LPG.",
    description: "Send a detailed question and receive a reply from our team during support hours.",
    value: "argon.lpg.service@gmail.com",
    href: "mailto:argon.lpg.service@gmail.com",
  },
  {
    id: "location",
    title: "Visit us now",
    imageAlt: "Argon LPG branch storefront.",
    description: "Visit our Santa Ana office or find the Argon LPG branch nearest to your location.",
    value: "2781 Street 6, Santa Ana, Manila, 1009, Philippines",
    href: "/home#branches",
  },
];

const helpTopics = [
  {
    id: "orders",
    icon: "bi-cart3",
    title: "Order support",
    description: "Need an update on your delivery or help with an order? Have your order reference ready when you contact us.",
  },
  {
    id: "products",
    icon: "bi-box-seam",
    title: "Product questions",
    description: "Ask about cylinder sizes, product availability, and choosing LPG for your home or business.",
  },
  {
    id: "business",
    icon: "bi-briefcase",
    title: "Business inquiries",
    description: "Talk to our team about LPG supply, dealership opportunities, and other partnership interests.",
  },
];


const path = [
  {destination: "/cs.png"}, 
  {destination: "/email.png"},
  {destination: "/argon-store.png"}
]

export default function ContactUs() {
  return (
    <>
      <main className={legalStyles.page}>
        <header className={legalStyles.hero}>
          <div className={`container ${styles.headerContent}`}>
            <div className={styles.copy}>
              <h1 className={styles.title}>Contact us</h1>
              <p className={styles.tagline}>We&apos;re here to help.</p>
              <p className={styles.intro}>
                Questions about LPG products, deliveries, or your order?
                Get in touch with our team.
              </p>
              <p className= {`gap-2 d-flex align-items-center my-2 ${styles.subtitle}`}>  
                <i className="bi bi-clock text-primary" aria-hidden="true" />
                Monday to Saturday. 6:00AM - 6:00PM</p>
            </div>
            <div className={styles.illustration}>
              <Image
                src="/cc.png"
                alt="Argon LPG customer support representative wearing a headset."
                fill
                priority
                sizes="(min-width: 1200px) 420px, (min-width: 768px) 38vw, 320px"
                className={styles.image}
              />
            </div>
          </div>
        </header>
        <section className="container my-4">
            <div className="row g-3">
                {contactCards.map(({ id, title, imageAlt, description, value, href }, index) => (
                <div key={id} className="col-12 col-md-4">
                  <IllustrationCard
                    imageSrc={path[index].destination}
                    imageAlt={imageAlt}
                    title={title}
                    description={description}
                    action={{ href, label: value }}
                  />
                </div>
                ))} 
            </div>
        </section>
        <section className="container my-4" aria-labelledby="contact-help-title">
          <div className="row justify-content-center align-items-start g-4">
            <div className="col-12 col-lg-4">
              <div className={styles.helpPanel}>
                <h2 id="contact-help-title" className={styles.helpTitle}>
                  How can we help?
                </h2>
                <p className={styles.helpIntro}>
                  Tell us what you need, and we&apos;ll help you with the next steps.
                </p>
                <ul className={styles.helpTopics}>
                  {helpTopics.map(({ id, icon, title, description }) => (
                    <li key={id} className={styles.helpTopic}>
                      <span className={styles.helpIcon} aria-hidden="true">
                        <i className={`bi ${icon}`} />
                      </span>
                      <div>
                        <h3 className={styles.helpTopicTitle}>{title}</h3>
                        <p className={styles.helpDescription}>{description}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <Link href="/home#branches" className={`${styles.branchLink}`}>
                  <i className="bi bi-geo-alt" aria-hidden="true" />
                  Find a branch
                </Link>
              </div>
            </div>
            <div className="col-12 col-lg-8 my-4">
              <InquiryForm variant="contact" />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
