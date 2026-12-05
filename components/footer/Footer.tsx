import Image from "next/image";
import Link from "next/link";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer id="footer" className={styles.footer}>
      <div id="site-footer" className="container">
        <div className={styles.grid}>
          <section className={styles.section} aria-labelledby="footer-about">
            <h2 id="footer-about" className={styles.heading}>
              <Image src="/argon-logo.png" alt="" width={28} height={28} className={styles.logo} />
              <span className={styles.title}>About Us</span>
            </h2>
            <ul className={styles.content}>
              <li><Link href="/home#about">About Argon</Link></li>
              <li><Link href="/faqs">FAQs</Link></li>
              <li><Link href="/partner-with-us">Partner with us</Link></li>
            </ul>
          </section>
          <section className={styles.section} aria-labelledby="footer-policies">
            <h2 id="footer-policies" className={styles.heading}>
              <i className={`bi bi-link-45deg ${styles.icon}`} aria-hidden="true" />
              <span className={styles.title}>Policies</span>
            </h2>
            <ul className={styles.content}>
              <li><a href="/privacy-policy">Privacy policy</a></li>
              <li><a href="/terms-and-conditions">Terms and Conditions</a></li>
              <li><Link href="/return-and-exchange-policy">Return &amp; Exchange Policy</Link></li>
            </ul>
          </section>
          <section className={styles.section} aria-labelledby="footer-address">
            <h2 id="footer-address" className={styles.heading}>
              <i className={`bi bi-geo-alt-fill ${styles.icon}`} aria-hidden="true" />
              <span className={styles.title}>Corporate Address</span>
            </h2>
            <address className={styles.content}>
              <span>2781 Street 6, Santa Ana, Manila<br />1009, Philippines</span>
            </address>
          </section>
          <section className={styles.section} aria-labelledby="footer-email">
            <h2 id="footer-email" className={styles.heading}>
              <i className={`bi bi-send-fill ${styles.icon}`} aria-hidden="true" />
              <span className={styles.title}>Stay updated</span>
            </h2>
            <div className={styles.content}>
              <a href="mailto:argon.lpg.service@gmail.com">argon.lpg.service@gmail.com</a>
            </div>
          </section>
          <section className={styles.section} aria-labelledby="footer-phone">
            <h2 id="footer-phone" className={styles.heading}>
              <i className={`bi bi-telephone-fill ${styles.icon}`} aria-hidden="true" />
              <span className={styles.title}>Dial Now</span>
            </h2>
            <ul className={styles.content}>
              <li><a href="tel:0288977777">8897-7777</a></li>
              <li><a href="tel:09155487777">0915-5487-777</a></li>
              <li><a href="tel:09189657777">0918-9657-777</a></li>
            </ul>
          </section>
        </div>
        <div className={styles.bottom}>
          <ul className={styles.socials} aria-label="Social media">
            {[
              { name: "Facebook", icon: "bi-facebook" },
              { name: "YouTube", icon: "bi-youtube" },
              { name: "Twitter", icon: "bi-twitter" },
              { name: "TikTok", icon: "bi-tiktok" },
            ].map(({ name, icon }) => (
              <li key={name}><a href="#" aria-label={name}><i className={`bi ${icon}`} aria-hidden="true" /></a></li>
            ))}
          </ul>
          <small>&copy; Argon LPG Incorporation</small>
        </div>
      </div>
    </footer>
  );
}