import type { Game } from "../lib/api";

export function GameCard({ game }: { game: Game }) {
  const year = game.released ? game.released.slice(0, 4) : "";

  return (
    <article className="card">
      <div className="cardCover">
        {game.background ? (
          <img src={game.background} alt={game.name} />
        ) : (
          <div className="cardCoverEmpty">🎮</div>
        )}
      </div>
      <div className="cardBody">
        <span className="cardCategory">{game.genre}</span>
        <h3 className="cardName">{game.name}</h3>
        <p className="cardDesc">
          {year && <>{year} · </>}★ {game.rating.toFixed(1)}
        </p>
      </div>
    </article>
  );
}
