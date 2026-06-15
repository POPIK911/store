import { GameCard } from "./components/GameCard";
import { getRandomGames, type Game } from "./lib/api";

// Рендерим на каждый запрос — подборка игр каждый раз новая.
export const dynamic = "force-dynamic";

export default async function Page() {
  let games: Game[] = [];
  let failed = false;
  try {
    games = await getRandomGames(8);
  } catch {
    failed = true;
  }

  return (
    <main>
      <header className="hero">
        <p className="kicker">Каталог игр</p>
        <h1 className="heroTitle">
          Тысячи игр <br />в <span className="mark">одном</span> месте.
        </h1>
        <p className="heroSub">
          Лендинг на Next.js с серверным рендерингом: подборка игр приходит из
          API ещё до отправки HTML, поэтому страница сразу готова и
          индексируется.
        </p>
        <div className="cta">
          <a className="btn btnPrimary" href="http://localhost:3000">
            Открыть витрину
          </a>
          <a className="btn btnGhost" href="http://localhost:3001">
            Панель управления
          </a>
        </div>
      </header>

      <section className="section">
        <div className="sectionHead">
          <h2 className="sectionTitle">Случайная подборка</h2>
          {!failed && (
            <span className="sectionCount">Обновляется каждый визит</span>
          )}
        </div>

        {failed ? (
          <p className="note">
            Не удалось загрузить игры — попробуйте обновить страницу позже.
          </p>
        ) : (
          <div className="grid">
            {games.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
