export type Screenshot = {
  id: string;
  url: string;
};

export type App = {
  id: number;
  name: string;
  slug: string;
  category: string;
  description: string;
  icon: string;
  rating: number;
  cover: string | null;
  screenshots: Screenshot[];
};

export type User = {
  id: number;
  email: string;
  role: string;
};

export type AuthResponse = {
  user: User;
  token: string;
};

export type AppInput = {
  name: string;
  slug: string;
  description: string;
  category: string;
};

// --- Игры (RAWG) ----------------------------------------------------------

export type Accent = "gold" | "teal" | "violet";

export type Game = {
  /** Числовой id из RAWG или local-<id> для админки. */
  id: string;
  slug: string;
  name: string;
  released: string | null;
  rating: number; // 0..5
  metacritic: number | null;
  background: string | null;
  genres: string[];
  platforms: string[]; // pc, playstation, xbox, nintendo…
  screenshots: string[];
  /** Производная цена в рублях. */
  price: number;
  accent: Accent;
  source: "api" | "admin";
};

export type GameDetail = {
  description: string;
  website: string | null;
};

export type GameSearchParams = {
  query: string;
  /** Жанр (slug) RAWG: action, shooter, role-playing-games-rpg… */
  genre?: string;
  /** Сортировка: -added, -metacritic, -released, name… */
  ordering?: string;
  page?: number;
  pageSize?: number;
};

export type GameSearchResult = {
  total: number;
  games: Game[];
};
