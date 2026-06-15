import type { Game } from "@ministore/api";
import styles from "./GameCard.module.css";

type Props = {
  game: Game;
  onOpen: (game: Game) => void;
};

export function GameCard({ game, onOpen }: Props) {
  return (
    <article
      className={`${styles.card} ${styles[game.accent]}`}
      onClick={() => onOpen(game)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter") onOpen(game);
      }}
    >
      <div className={styles.cover}>
        {game.background ? (
          <img
            className={styles.coverImg}
            src={game.background}
            alt={game.name}
            loading="lazy"
          />
        ) : (
          <div className={styles.coverEmpty}>{game.name.charAt(0)}</div>
        )}

        {game.source === "admin" && <span className={styles.badge}>Своё</span>}
        {game.metacritic !== null && (
          <span className={styles.meta}>{game.metacritic}</span>
        )}
      </div>

      <div className={styles.body}>
        <h3 className={styles.name}>{game.name}</h3>
        <div className={styles.row}>
          <span className={styles.genre}>{game.genres[0] ?? "Игра"}</span>
          <span className={styles.price}>
            {game.price.toLocaleString("ru-RU")} ₽
          </span>
        </div>
      </div>
    </article>
  );
}
