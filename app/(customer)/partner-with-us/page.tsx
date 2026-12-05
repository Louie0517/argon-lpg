import PartnershipFAQs from "./PartnershipFAQs";
import InquiryForm from "@/components/form/InquiryForm";
import Footer from "@/components/footer/Footer";
import IllustrationCard from "@/components/IllustrationCard";


import Image from "next/image";
import styles from "./PartnerWithUs.module.css";

const shortcuts = [
  {
    href: "#dealership-inquiries",
    title: "Dealership inquiries",
    description:
      "For businesses interested in carrying and distributing Argon LPG.",
  },
  {
    href: "#business-supply",
    title: "Business supply",
    description:
      "Explore LPG supply options for your business or organization.",
  },
  {
    href: "#other-partnerships",
    title: "Other partnerships",
    description:
      "Connect with us about collaborations and other business opportunities.",
  },
];

const path = [
  {destination: "/inquiry.png"}, 
  {destination: "/supply.png"},
  {destination: "/partnership.png"}
]


const steps = [
  { title: "Send an inquiry", description: "Share your business details, location, and partnership interests." },
  { title: "Discuss your requirements", description: "Talk with our team about your needs and suitable partnership options." },
  { title: "Review the next steps", description: "Review the requirements and agree on how to move forward." },
];

const conversationDetails = [
  {
    icon: "bi-briefcase",
    title: "Business details",
    description: "Tell us about your business or organization.",
  },
  {
    icon: "bi-geo-alt",
    title: "Preferred location",
    description: "Let us know your city or municipality.",
  },
  {
    icon: "bi-layers",
    title: "Partnership interest",
    description: "Share the type of partnership you’re interested in.",
  },
];

export default function PartnerWithUs() {
  return (
    <main className="partner-with-us-page">
      <header className={styles.hero}>
        <div className={styles.image}>
          <Image
            src="/partner-with-us-hero.webp"
            alt="Illustration of an LPG representative discussing a partnership with a local business owner."
            fill
            priority
            sizes="(max-width: 767px) 100vw, 60vw"
            className={styles.photo}
          />
        </div>
        <div className={`container ${styles.inner}`}>
          <div className={styles.copy}>
            <h1 className={styles.title}>Partner with us</h1>
            <p className={styles.tagline}>Grow your business with Argon LPG.</p>
            <p className={styles.description}>
              Tell us about your business and explore a partnership that fits your goals.
            </p>
          </div>
        </div>
        <svg className={styles.waves} viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path fill="#50b4fa" d="M0 0C350 20 550 145 900 85S1240 20 1440 35V120H0Z" />
          <path fill="#0050c0" d="M0 40C320 10 610 150 950 95S1260 50 1440 60V120H0Z" />
          <path fill="#fff" d="M0 95C320 40 620 150 960 112S1250 95 1440 90V120H0Z" />
        </svg>
      </header>

    <section className="container my-4" aria-label="Partnership options">
      <div className="row g-3">
        {shortcuts.map(({ href, title, description }, index) => (
          <div key={href} id={href.slice(1)} className="col-12 col-md-4">
            <IllustrationCard
              imageSrc={path[index].destination}
              imageAlt=""
              title={title}
              description={description}
            />
          </div>
        ))}
      </div>
    </section>

    <section id="how-it-works" className="container my-4" aria-labelledby="how-it-works-title">
      <div className={`${styles.slide} ${styles.howItWorks}`}>
        <h2 id="how-it-works-title" className={styles.stepsHeading}>How it works</h2>
        <ol className={styles.steps}>
          {steps.map(({ title, description }, index) => (
            <li key={title} className={styles.step}>
              <span className={styles.stepNumber} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h3 className={styles.stepTitle}>{title}</h3>
                <p className={styles.stepDescription}>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>

    <section className="container my-4">
     <div className="row g-4 align-items-start">
      <div className="col-12 col-lg-4">
        <div className={`rounded-4 ${styles.slide}`}>
          <h2 className={`h3 fw-bold ${styles.slideHeading}`}>
            Start a conversation
          </h2>

          <p className="text-secondary">
            Share your location, business type, and partnership interests.
            Our team will review your inquiry and discuss suitable next steps.
          </p>

          <ul className="list-unstyled border-top pt-4 mt-4 mb-0 d-grid gap-4">
            {conversationDetails.map(({ icon, title, description }) => (
              <li key={title} className="d-flex align-items-start gap-3">
                <span className="text-primary rounded-3 p-2 d-inline-flex flex-shrink-0">
                  <i className={`bi ${icon} fs-4`} aria-hidden="true" />
                </span>

                <div>
                  <h3 className="h6 fw-bold mb-1">{title}</h3>
                  <p className="small text-secondary mb-0">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        
        <PartnershipFAQs />
      </div>

      <div className="col-12 col-lg-8">
        <InquiryForm variant="partnership" />
      </div>
    </div>  
    </section>

    

      <Footer/>
    </main>
  );
}
