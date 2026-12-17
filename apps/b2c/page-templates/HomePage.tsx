
import type { UmbracoPage } from "../types/cms";
import { BlockResolver } from "../resolvers/BlockResolver";
import styles from "./HomePage.module.css";

type HomePageProps = {
  page: UmbracoPage;
};

export function HomePage({ page }: HomePageProps) {
  const blocks = page.properties.pageBlocks?.items ?? [];

  const sections = blocks.map(block => (
    <BlockResolver key={block.content.id} block={block} />
  ));

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1 className={styles.visuallyHidden}>
          {page.name}
        </h1>

        {sections}

        <section className={styles.guide} id="project-guide">
          <div>
            <span>Project guide</span>
            <h2>Before you pick up a brush</h2>
          </div>
          <div>
            <details>
              <summary>How do I test a colour at home?</summary>
              <p>Paint a large sample on a movable board. Once dry, hold it next to your flooring and furniture. Check it by the window, in a shaded corner and under your evening lights.</p>
            </details>
            <details>
              <summary>How much paint will I need?</summary>
              <p>Multiply the width of each wall by its height. Add the areas together and subtract doors and windows. Multiply by the number of coats, then divide by the coverage per litre on the tin.</p>
            </details>
            <details>
              <summary>Can I use the same paint on floors and walls?</summary>
              <p>Floors need a finish designed for foot traffic. Check that the tin lists your surface and allow the full curing time before moving furniture back in.</p>
            </details>
          </div>
        </section>
      </main>
    </div>
  );
}
