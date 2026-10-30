
import type { UmbracoPage } from "../types/cms";
import { BlockResolver } from "../resolvers/BlockResolver";
import styles from "./HomePage.module.css";

type HomePageProps = {
  page: UmbracoPage;
};

export function HomePage({ page }: HomePageProps) {
  const blocks = page.properties.pageBlocks?.items ?? [];

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1 className={styles.visuallyHidden}>
          {page.name}
        </h1>

        {blocks.map((block) => (
          <BlockResolver
            key={block.content.id}
            block={block}
          />
        ))}
      </main>
    </div>
  );
}
