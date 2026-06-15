import styles from "./States.module.css";

export function Loader() {
  return (
    <div className={styles.state}>
      <div className={styles.spinner} />
      <p className={styles.text}>Загружаем приложения…</p>
    </div>
  );
}
