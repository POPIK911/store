import Link from "next/link";

export default function NotFound() {
  return (
    <main className="center">
      <h1>404</h1>
      <p>Такой страницы нет.</p>
      <p>
        <Link className="navLink navCta" href="/">
          ← Вернуться на главную
        </Link>
      </p>
    </main>
  );
}
