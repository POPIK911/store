"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="center">
      <h1>Ошибка</h1>
      <p>{error.message || "Что-то пошло не так."}</p>
      <p>
        <button className="btn btnPrimary" type="button" onClick={reset}>
          Попробовать снова
        </button>
      </p>
    </main>
  );
}
