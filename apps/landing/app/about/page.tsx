import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "О проекте — MiniStore",
  description: "MiniStore — учебная монорепа: витрина, админка и лендинг.",
};

export default function AboutPage() {
  return (
    <main className="prose">
      <h1>О проекте</h1>
      <p>
        MiniStore — учебная монорепа из трёх приложений. Витрина (React SPA) —
        каталог с поиском и фильтрами. Админка (React SPA) — CRUD, авторизация и
        загрузка изображений. Лендинг (этот сайт, Next.js + SSR) — публичная
        страница с данными из общего API.
      </p>
      <p>
        Эта страница рендерится на сервере: подборка игр загружается из API до
        отправки HTML. Благодаря этому поисковые системы видят готовый контент,
        а пользователь — мгновенно заполненную страницу, без пустого{" "}
        <code>{'<div id="root">'}</code> и спиннеров.
      </p>
    </main>
  );
}
