import Link from "next/link";

export function Header() {
  return (
    <nav className="nav">
      <Link className="logo" href="/">
        ◆ MiniStore
      </Link>
      <div className="navLinks">
        <Link className="navLink" href="/">
          Главная
        </Link>
        <Link className="navLink" href="/about">
          О проекте
        </Link>
        <a
          className="navLink navCta"
          href="http://localhost:3001"
          target="_blank"
          rel="noreferrer"
        >
          Админка
        </a>
      </div>
    </nav>
  );
}
