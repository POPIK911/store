import Link from "next/link";

export function Footer() {
  return (
    <footer className="footer">
      <span className="footerBrand">MiniStore</span>
      <div className="navLinks">
        <Link className="navLink" href="/">
          Главная
        </Link>
        <Link className="navLink" href="/about">
          О проекте
        </Link>
      </div>
      <span>Учебный проект · 2026</span>
    </footer>
  );
}
