import Link from "next/link";
import styles from "./StoreHeader.module.css";

export function StoreHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link href="/" className={styles.brand}>
          Forma Goods
        </Link>

        <nav aria-label="Primary navigation">
          <Link href="/" className={styles.navLink}>
            Products
          </Link>
        </nav>
      </div>
    </header>
  );
}