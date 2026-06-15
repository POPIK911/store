import type {
  Accent,
  App,
  AppInput,
  AuthResponse,
  Game,
  GameDetail,
  GameSearchParams,
  GameSearchResult,
} from "./types";

const BASE_URL =
  (import.meta as { env?: Record<string, string> }).env?.VITE_API_URL ??
  "http://localhost:4000";

let authToken: string | null = null;

/** Сохранить токен, который будет подставляться в защищённые запросы. */
export function setToken(token: string | null): void {
  authToken = token;
}

function headers(json = true): Record<string, string> {
  const h: Record<string, string> = {};
  if (json) h["Content-Type"] = "application/json";
  if (authToken) h["Authorization"] = `Bearer ${authToken}`;
  return h;
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Ошибка ${res.status}`;
    try {
      const body = await res.json();
      if (body?.message) message = body.message;
    } catch {
      /* тело может быть пустым */
    }
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// --- Витрина «Игры» (источник данных — RAWG) ------------------------------

const RAWG_URL = "https://api.rawg.io/api/games";
const RAWG_KEY =
  (import.meta as { env?: Record<string, string> }).env?.VITE_RAWG_KEY ??
  "0e988ee71cdb49f2bf5600add981c92e";

type RawgGame = {
  id: number;
  slug: string;
  name: string;
  released: string | null;
  rating: number;
  metacritic: number | null;
  background_image: string | null;
  genres?: { name: string }[];
  parent_platforms?: { platform: { slug: string } }[];
  short_screenshots?: { image: string }[];
};

const ACCENTS: Accent[] = ["gold", "teal", "violet"];

// Детерминированная цена в рублях из рейтинга/метакритики игры.
function priceInRub(g: RawgGame): number {
  const base = g.metacritic ?? (Math.round(g.rating * 20) || 50);
  const raw = 499 + base * 25 + (g.id % 300);
  return Math.round(raw / 10) * 10 - 1; // округляем до ...9
}

function rawgToGame(g: RawgGame): Game {
  return {
    id: String(g.id),
    slug: g.slug,
    name: g.name,
    released: g.released,
    rating: g.rating,
    metacritic: g.metacritic,
    background: g.background_image,
    genres: g.genres?.map((x) => x.name) ?? [],
    platforms: g.parent_platforms?.map((p) => p.platform.slug) ?? [],
    screenshots: g.short_screenshots?.map((s) => s.image) ?? [],
    price: priceInRub(g),
    accent: ACCENTS[g.id % ACCENTS.length],
    source: "api",
  };
}

// Товары из локального сервера (их создают в админке) → форма игры.
async function fetchAdminGames(query: string): Promise<Game[]> {
  try {
    const apps = await fetch(`${BASE_URL}/apps`).then((r) => handle<App[]>(r));
    const q = query.trim().toLowerCase();
    return apps
      .filter(
        (a) =>
          !q ||
          a.name.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q),
      )
      .map((a, i) => ({
        id: `local-${a.id}`,
        slug: a.slug,
        name: a.name,
        released: null,
        rating: a.rating,
        metacritic: null,
        background: a.cover,
        genres: a.category ? [a.category] : [],
        platforms: [],
        screenshots: a.screenshots.map((s) => s.url),
        price: Math.max(199, Math.round(a.rating * 500) || 499),
        accent: ACCENTS[i % ACCENTS.length],
        source: "admin" as const,
      }));
  } catch {
    return [];
  }
}

/**
 * Поиск игр. Фильтры (жанр, сортировка) собирают новый запрос к RAWG.
 * Товары из админки добавляются в начало первой страницы.
 */
export async function searchGames(
  params: GameSearchParams,
): Promise<GameSearchResult> {
  const { query, genre, ordering = "-added", page = 1, pageSize = 12 } = params;

  const url = new URL(RAWG_URL);
  url.searchParams.set("key", RAWG_KEY);
  const q = query.trim();
  if (q) url.searchParams.set("search", q);
  if (genre) url.searchParams.set("genres", genre);
  url.searchParams.set("ordering", ordering);
  url.searchParams.set("page", String(page));
  url.searchParams.set("page_size", String(pageSize));

  const data = await fetch(url).then((r) =>
    handle<{ count: number; results: RawgGame[] }>(r),
  );

  const apiGames = data.results.map(rawgToGame);
  const adminGames = page === 1 ? await fetchAdminGames(q) : [];

  return { total: data.count, games: [...adminGames, ...apiGames] };
}

/** Детали игры (описание, сайт) для модального окна. */
export async function getGameDetail(id: string): Promise<GameDetail> {
  const url = new URL(`${RAWG_URL}/${id}`);
  url.searchParams.set("key", RAWG_KEY);
  const g = await fetch(url).then((r) =>
    handle<{ description_raw?: string; website?: string }>(r),
  );
  return {
    description: g.description_raw ?? "",
    website: g.website || null,
  };
}

// --- Авторизация ----------------------------------------------------------

export function register(
  email: string,
  password: string,
): Promise<AuthResponse> {
  return fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ email, password }),
  }).then((r) => handle<AuthResponse>(r));
}

export function login(email: string, password: string): Promise<AuthResponse> {
  return fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ email, password }),
  }).then((r) => handle<AuthResponse>(r));
}

// --- Админка: CRUD --------------------------------------------------------

export function getAdminApps(): Promise<App[]> {
  return fetch(`${BASE_URL}/admin/apps`, { headers: headers(false) }).then(
    (r) => handle<App[]>(r),
  );
}

export function getAdminApp(id: number): Promise<App> {
  return fetch(`${BASE_URL}/admin/apps/${id}`, {
    headers: headers(false),
  }).then((r) => handle<App>(r));
}

export function createApp(input: AppInput): Promise<App> {
  return fetch(`${BASE_URL}/admin/apps`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(input),
  }).then((r) => handle<App>(r));
}

export function updateApp(id: number, input: Partial<AppInput>): Promise<App> {
  return fetch(`${BASE_URL}/admin/apps/${id}`, {
    method: "PATCH",
    headers: headers(),
    body: JSON.stringify(input),
  }).then((r) => handle<App>(r));
}

export function deleteApp(id: number): Promise<void> {
  return fetch(`${BASE_URL}/admin/apps/${id}`, {
    method: "DELETE",
    headers: headers(false),
  }).then((r) => handle<void>(r));
}

// --- Админка: файлы -------------------------------------------------------

export function uploadCover(id: number, file: File): Promise<App> {
  const form = new FormData();
  form.append("cover", file);
  return fetch(`${BASE_URL}/admin/apps/${id}/cover`, {
    method: "POST",
    headers: headers(false),
    body: form,
  }).then((r) => handle<App>(r));
}

export function uploadScreenshots(id: number, files: File[]): Promise<App> {
  const form = new FormData();
  for (const file of files) form.append("screenshots", file);
  return fetch(`${BASE_URL}/admin/apps/${id}/screenshots`, {
    method: "POST",
    headers: headers(false),
    body: form,
  }).then((r) => handle<App>(r));
}

export function deleteScreenshot(id: number, shotId: string): Promise<App> {
  return fetch(`${BASE_URL}/admin/apps/${id}/screenshots/${shotId}`, {
    method: "DELETE",
    headers: headers(false),
  }).then((r) => handle<App>(r));
}
