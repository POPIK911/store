import styles from "./States.module.css";

type Props = {
  message?: string;
};

export function EmptyState({ message = "Ничего не найдено" }: Props) {
  return (
    <div className={styles.state}>
      <div className={styles.emoji}>🔍</div>
      <p className={styles.text}>{message}</p>
    </div>
  );
}
