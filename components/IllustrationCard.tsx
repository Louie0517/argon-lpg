import Image from "next/image";
import Link from "next/link";
import styles from "./IllustrationCard.module.css";

type IllustrationCardProps = {
  imageSrc: string;
  imageAlt: string;
  title: string;
  description?: string;
  action?: {
    href: string;
    label: string;
  };
};

export default function IllustrationCard({
  imageSrc,
  imageAlt,
  title,
  description,
  action,
}: IllustrationCardProps) {
  return (
    <article className={`card text-center h-100 ${styles.card}`}>
      <div className={`card-body ${styles.body}`}>
        <Image
          src={imageSrc}
          alt={imageAlt}
          width={320}
          height={320}
          sizes="(max-width: 767px) 75vw, 220px"
          className={styles.illustration}
        />

        <h2 className={`card-title h4 ${styles.title}`}>{title}</h2>
        {description && <p className="card-text mb-0">{description}</p>}

        {action && (
          <Link href={action.href} className={styles.action}>
            {action.label}
          </Link>
        )}
      </div>
    </article>
  );
}
