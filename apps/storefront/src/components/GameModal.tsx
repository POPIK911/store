import { useEffect, useState } from "react";
import { getGameDetail, type Game, type GameDetail } from "@ministore/api";
import styles from "./GameModal.module.css";

type Props = {
  game: Game;
  onClose: () => void;
};

export function GameModal({ game, onClose }: Props) {
  const [detail, setDetail] = useState<GameDetail | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  // Описание подгружаем только для игр из RAWG (у админских его нет).
  useEffect(() => {
    if (game.source !== "api") return;
    let alive = true;
    getGameDetail(game.id)
      .then((d) => alive && setDetail(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [game]);

  const year = game.released ? game.released.slice(0, 4) : "—";

  return (
    <div
      className={`${styles.overlay} ${styles[game.accent]}`}
      onClick={onClose}
    >
      <div
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-label={game.name}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className={styles.close}
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
        >
          ×
        </button>

        <div className={styles.hero}>
          {game.background ? (
            <img src={game.background} alt={game.name} />
          ) : (
            <div className={styles.heroEmpty}>{game.name.charAt(0)}</div>
          )}
          <div className={styles.heroFade} />
          <h2 className={styles.name}>{game.name}</h2>
        </div>

        <div className={styles.body}>
          <div className={styles.statRow}>
            <span className={styles.price}>
              {game.price.toLocaleString("ru-RU")} ₽
            </span>
            <div className={styles.chips}>
              <span className={styles.chip}>★ {game.rating.toFixed(1)}</span>
              {game.metacritic !== null && (
                <span className={styles.chip}>MC {game.metacritic}</span>
              )}
              <span className={styles.chip}>{year}</span>
            </div>
          </div>

          {game.genres.length > 0 && (
            <div className={styles.tags}>
              {game.genres.map((g) => (
                <span key={g} className={styles.tag}>
                  {g}
                </span>
              ))}
            </div>
          )}

          {game.screenshots.length > 0 && (
            <div className={styles.shots}>
              {game.screenshots.map((src) => (
                <img key={src} src={src} alt="" loading="lazy" />
              ))}
            </div>
          )}

          {detail?.description && (
            <p className={styles.description}>{detail.description}</p>
          )}

          <button className={styles.buy} type="button" onClick={onClose}>
            Купить за {game.price.toLocaleString("ru-RU")} ₽
          </button>

          {detail?.website && (
            <a
              className={styles.link}
              href={detail.website}
              target="_blank"
              rel="noreferrer"
            >
              Официальный сайт →
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
