export type Game = {
  id: number;
  name: string;
  genre: string;
  released: string | null;
  rating: number;
  background: string | null;
};

const RAWG_KEY = process.env.RAWG_KEY ?? "0e988ee71cdb49f2bf5600add981c92e";

type RawgGame = {
  id: number;
  name: string;
  released: string | null;
  rating: number;
  background_image: string | null;
  genres?: { name: string }[];
};

/**
 * Серверный fetch случайной подборки игр из RAWG.
 * Берём случайную страницу среди популярных игр, поэтому при каждом запросе
 * (cache: "no-store") список разный.
 */
export async function getRandomGames(count = 8): Promise<Game[]> {
  const page = Math.floor(Math.random() * 20) + 1;
  const url =
    `https://api.rawg.io/api/games?key=${RAWG_KEY}` +
    `&ordering=-added&page_size=${count}&page=${page}`;

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`RAWG вернул ${res.status}`);

  const data = (await res.json()) as { results: RawgGame[] };
  return data.results.map((g) => ({
    id: g.id,
    name: g.name,
    genre: g.genres?.[0]?.name ?? "Игра",
    released: g.released,
    rating: g.rating,
    background: g.background_image,
  }));
}
