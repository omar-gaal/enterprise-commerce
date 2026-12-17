import { ButtonLink } from "@enterprise/ui";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { blocks, first, link, text, type Block } from "../../../lib/umbraco/home";
import { getProductImageUrl } from "../../../lib/umbraco/media";
import { ProductListing } from "../products/ProductListing";
import styles from "./HomeBlock.module.css";

const paths: Record<string, string> = {
  tag: "M3 3h8l10 10-8 8L3 11Z M8 8h.1",
  check: "M4 12l5 5L20 6",
  package: "M3 7l9-5 9 5v10l-9 5-9-5Z M3 7l9 5 9-5M12 12v10M7.5 4.5l9 5",
  clock: "M12 3a9 9 0 1 0 .01 0M12 7v5l3 2",
  shield: "M12 2l9 4v5q0 7-9 11-9-4-9-11V6Z",
  truck: "M2 17V5h12v12H7m7-9h4l4 5v4h-2M5 15a2 2 0 1 0 .01 0M18 15a2 2 0 1 0 .01 0",
  "shopping-bag": "M4 7h16l1 14H3ZM8 9V6a4 4 0 0 1 8 0v3",
};

export function HomeBlock({ block }: { block: Block }) {
  const { contentType, properties: p } = block;
  const heading = text(p.heading);
  const href = link(p.ctaLink);
  const action = href && text(p.ctaText) && (
    <ButtonLink as={Link} href={href}>{text(p.ctaText)} <span aria-hidden>→</span></ButtonLink>
  );

  switch (contentType) {
    case "heroBlock":
    case "imageTextBlock": {
      const hero = contentType === "heroBlock";
      const src = getProductImageUrl(text(first(hero ? p.heroImage : p.image).url));
      return (
        <section className={hero ? styles.hero : styles.feature} data-side={p.imagePosition}>
          <div className={styles.copy}>
            {hero ? <h1>{heading}</h1> : <h2>{heading}</h2>}
            {text(p.description) && <p>{text(p.description)}</p>}
            {action}
          </div>
          {src && <Image src={src} width={hero ? 738 : 225} height={hero ? 414 : 225}
            alt={hero ? "" : text(p.imageAlt)} sizes="(max-width: 720px) 100vw, 50vw" />}
        </section>
      );
    }
    case "benefitsBlock":
      return (
        <section className={styles.benefits}>
          {heading && <h2>{heading}</h2>}
          <ul>{blocks(p.benefits).map(({ id, properties: item }) => (
            <li key={id}>
              <svg aria-hidden viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor"
                strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d={paths[text(item.icon)] ?? paths.check} />
              </svg>
              <strong>{text(item.heading)}</strong>
              <p>{text(item.description)}</p>
            </li>
          ))}</ul>
        </section>
      );
    case "productListingBlock":
      return (
        <section className={styles.catalogue} id="catalogue">
          <div><h2>{heading || "Product catalogue"}</h2><Link href="/products">View all →</Link></div>
          <Suspense fallback={<p role="status">Loading products…</p>}><ProductListing /></Suspense>
        </section>
      );
    case "faqBlock":
      return (
        <section className={styles.faq}>
          <h2>{heading}</h2>
          <div>{blocks(p.questions).map(({ id, properties: item }) => (
            <details key={id}><summary>{text(item.question)}</summary><p>{text(item.answer)}</p></details>
          ))}</div>
        </section>
      );
    case "ctaBlock":
      return (
        <section className={styles.cta}>
          <div><h2>{heading}</h2>{text(p.description) && <p>{text(p.description)}</p>}</div>
          {action}
        </section>
      );
    default:
      return null;
  }
}
