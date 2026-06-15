import { useState } from "react";
import {
  deleteApp,
  getAdminApps,
  setToken,
  type App as AppModel,
  type AuthResponse,
  type User,
} from "@ministore/api";
import { AppForm } from "./components/AppForm";
import { AppsTable } from "./components/AppsTable";
import { AuthForm } from "./components/AuthForm";
import styles from "./App.module.css";

type Screen =
  | { name: "list" }
  | { name: "create" }
  | { name: "edit"; appId: number };

const TITLES: Record<Screen["name"], string> = {
  list: "Каталог приложений",
  create: "Новое приложение",
  edit: "Редактирование",
};

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [apps, setApps] = useState<AppModel[]>([]);
  const [screen, setScreen] = useState<Screen>({ name: "list" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadApps() {
    setLoading(true);
    setError(null);
    try {
      setApps(await getAdminApps());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось загрузить");
    } finally {
      setLoading(false);
    }
  }

  function handleAuth(result: AuthResponse) {
    setToken(result.token);
    setUser(result.user);
    setScreen({ name: "list" });
    loadApps();
  }

  function handleLogout() {
    setToken(null);
    setUser(null);
    setApps([]);
  }

  async function handleDelete(app: AppModel) {
    if (!window.confirm(`Удалить «${app.name}»?`)) return;
    try {
      await deleteApp(app.id);
      await loadApps();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось удалить");
    }
  }

  function handleSaved() {
    setScreen({ name: "list" });
    loadApps();
  }

  if (!user) {
    return <AuthForm onAuth={handleAuth} />;
  }

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          MiniStore<span className={styles.brandTag}>admin</span>
        </div>

        <nav className={styles.nav}>
          <button
            type="button"
            className={`${styles.navItem} ${screen.name === "list" ? styles.navActive : ""}`}
            onClick={() => setScreen({ name: "list" })}
          >
            Каталог
          </button>
          <button
            type="button"
            className={`${styles.navItem} ${screen.name !== "list" ? styles.navActive : ""}`}
            onClick={() => setScreen({ name: "create" })}
          >
            Добавить
          </button>
        </nav>

        <div className={styles.userBox}>
          <div className={styles.userEmail}>{user.email}</div>
          <div className={styles.userRole}>роль: {user.role}</div>
          <button
            className={styles.logout}
            type="button"
            onClick={handleLogout}
          >
            Выйти
          </button>
        </div>
      </aside>

      <main className={styles.content}>
        <header className={styles.pageHead}>
          <h1 className={styles.pageTitle}>{TITLES[screen.name]}</h1>
          {screen.name === "list" && (
            <button
              className={styles.add}
              type="button"
              onClick={() => setScreen({ name: "create" })}
            >
              + Добавить
            </button>
          )}
        </header>

        {error && <p className={styles.error}>{error}</p>}

        {screen.name === "list" &&
          (loading ? (
            <p className={styles.muted}>Загрузка…</p>
          ) : apps.length === 0 ? (
            <p className={styles.muted}>Приложений пока нет.</p>
          ) : (
            <AppsTable
              apps={apps}
              onEdit={(app) => setScreen({ name: "edit", appId: app.id })}
              onDelete={handleDelete}
            />
          ))}

        {screen.name === "create" && (
          <AppForm
            appId={null}
            onSaved={handleSaved}
            onCancel={() => setScreen({ name: "list" })}
          />
        )}

        {screen.name === "edit" && (
          <AppForm
            appId={screen.appId}
            onSaved={handleSaved}
            onCancel={() => setScreen({ name: "list" })}
          />
        )}
      </main>
    </div>
  );
}
