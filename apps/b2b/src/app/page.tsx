import styles from "./page.module.css";
import { Button } from "@enterprise/ui";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1>Welcome Omar to B2B</h1>
        <Button>Click Me</Button>
      </main>
    </div>
  );
}
