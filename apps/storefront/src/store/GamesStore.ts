import { searchGames, type Game, type GameSearchParams } from "@ministore/api";
import { makeAutoObservable, runInAction } from "mobx";

/**
 * Хранилище витрины «Игры». Держит результаты поиска и состояния загрузки.
 * search собирает новый запрос, loadMore дозагружает следующую страницу.
 */
export class GamesStore {
  games: Game[] = [];
  total = 0;
  loading = false;
  loadingMore = false;
  error: string | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  async search(params: GameSearchParams): Promise<void> {
    this.loading = true;
    this.error = null;
    try {
      const result = await searchGames({ ...params, page: 1 });
      runInAction(() => {
        this.games = result.games;
        this.total = result.total;
      });
    } catch (e) {
      runInAction(() => {
        this.error = e instanceof Error ? e.message : "Неизвестная ошибка";
        this.games = [];
        this.total = 0;
      });
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }

  async loadMore(params: GameSearchParams, page: number): Promise<void> {
    if (this.loadingMore) return;
    this.loadingMore = true;
    try {
      const result = await searchGames({ ...params, page });
      runInAction(() => {
        this.games = [...this.games, ...result.games];
      });
    } catch {
      /* тихо: пользователь уже видит часть списка */
    } finally {
      runInAction(() => {
        this.loadingMore = false;
      });
    }
  }
}
