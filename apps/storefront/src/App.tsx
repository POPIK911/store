import { useEffect, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import type { Game } from "@ministore/api";
import { EmptyState } from "./components/EmptyState";
import { ErrorState } from "./components/ErrorState";
import { GameCard } from "./components/GameCard";
import { GameModal } from "./components/GameModal";
import { Loader } from "./components/Loader";
import { useStores } from "./store/context";
import styles from "./App.module.css";

const GENRES = [
  { value: "", label: "Все" },
  { value: "action", label: "Экшен" },
  { value: "shooter", label: "Шутеры" },
  { value: "role-playing-games-rpg", label: "RPG" },
  { value: "adventure", label: "Приключения" },
  { value: "strategy", label: "Стратегии" },
  { value: "indie", label: "Инди" },
  { value: "racing", label: "Гонки" },
  { value: "sports", label: "Спорт" },
  { value: "puzzle", label: "Головоломки" },
];

const SORTS = [
  { value: "-added", label: "Популярные" },
  { value: "-metacritic", label: "Рейтинг" },
  { value: "-released", label: "Новинки" },
];

export const App = observer(function App() {
  const { gamesStore } = useStores();

  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [genre, setGenre] = useState("");
  const [ordering, setOrdering] = useState("-added");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Game | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 400);
    return () => clearTimeout(t);
  }, [query]);

  const params = useMemo(
    () => ({ query: debounced, genre, ordering }),
    [debounced, genre, ordering],
  );

  useEffect(() => {
    setPage(1);
    gamesStore.search(params);
  }, [gamesStore, params]);

  function handleLoadMore() {
    const next = page + 1;
    setPage(next);
    gamesStore.loadMore(params, next);
  }

  const hasMore =
    !gamesStore.loading &&
    !gamesStore.error &&
    gamesStore.games.length > 0 &&
    gamesStore.games.length < gamesStore.total;

  function renderContent() {
    if (gamesStore.loading) return <Loader />;
    if (gamesStore.error) {
      return (
        <ErrorState
          message={gamesStore.error}
          onRetry={() => gamesStore.search(params)}
        />
      );
    }
    if (gamesStore.games.length === 0) {
      return <EmptyState message="Ничего не нашлось" />;
    }
    return (
      <>
        <section className={styles.grid}>
          {gamesStore.games.map((game) => (
            <GameCard key={game.id} game={game} onOpen={setSelected} />
          ))}
        </section>
        {hasMore && (
          <div className={styles.moreWrap}>
            <button
              className={styles.more}
              type="button"
              onClick={handleLoadMore}
              disabled={gamesStore.loadingMore}
            >
              {gamesStore.loadingMore ? "Загрузка…" : "Показать ещё"}
            </button>
          </div>
        )}
      </>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <span className={styles.brand}>
            <span className={styles.brandMark}>◆</span> GameVault
          </span>
          <div className={styles.search}>
            <span className={styles.searchIcon}>🔍</span>
            <input
              className={styles.searchInput}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по каталогу игр"
            />
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.toolbar}>
          <div className={styles.chips}>
            {GENRES.map((g) => (
              <button
                key={g.value}
                type="button"
                className={`${styles.chip} ${genre === g.value ? styles.chipOn : ""}`}
                onClick={() => setGenre(g.value)}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className={styles.sorts}>
            {SORTS.map((s) => (
              <button
                key={s.value}
                type="button"
                className={`${styles.sort} ${ordering === s.value ? styles.sortOn : ""}`}
                onClick={() => setOrdering(s.value)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {!gamesStore.loading && !gamesStore.error && (
          <p className={styles.count}>
            Найдено игр: {gamesStore.total.toLocaleString("ru-RU")}
          </p>
        )}

        {renderContent()}
      </main>

      {selected && (
        <GameModal game={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
});
