
import Image from "next/image";
import Link from "next/link";
import styles from "./HeroBlock.module.css";

type HeroBlockProps = {
  heading: string;
  description?: string;
  imageUrl?: string;
  ctaText?: string;
  ctaHref?: string;
  ctaTarget?: string;
};

export function HeroBlock({
  heading,
  description,
  imageUrl,
  ctaText,
  ctaHref,
  ctaTarget,
}: HeroBlockProps) {
  return (
    <section className={styles.hero}>
      <div className={styles.content}>
        <h2 className={styles.heading}>{heading}</h2>

        {description && (
          <p className={styles.description}>
            {description}
          </p>
        )}

        {ctaText && ctaHref && (
          <Link
            href={ctaHref}
            target={ctaTarget}
            rel={
              ctaTarget === "_blank"
                ? "noopener noreferrer"
                : undefined
            }
            className={styles.cta}
          >
            {ctaText}
          </Link>
        )}
      </div>

      {imageUrl && (
        <div className={styles.imageWrapper}>
          <Image
            src={imageUrl}
            alt=""
            fill
            sizes="(max-width: 800px) 100vw, 50vw"
            className={styles.image}
          />
        </div>
      )}
    </section>
  );
}
