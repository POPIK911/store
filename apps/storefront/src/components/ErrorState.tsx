import styles from "./States.module.css";

type Props = {
  message: string;
  onRetry: () => void;
};

export function ErrorState({ message, onRetry }: Props) {
  return (
    <div className={styles.state}>
      <div className={styles.emoji}>⚠️</div>
      <p className={styles.text}>{message}</p>
      <button className={styles.retry} type="button" onClick={onRetry}>
        Повторить
      </button>
    </div>
  );
}
