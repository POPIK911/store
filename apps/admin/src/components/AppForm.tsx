import { useEffect, useState, type FormEvent } from "react";
import { createApp, getAdminApp, updateApp, type App } from "@ministore/api";
import { ImageUploader } from "./ImageUploader";
import styles from "./AppForm.module.css";

type Props = {
  /** id редактируемого приложения или null для создания нового. */
  appId: number | null;
  onSaved: () => void;
  onCancel: () => void;
};

const empty = { name: "", slug: "", description: "", category: "" };

export function AppForm({ appId, onSaved, onCancel }: Props) {
  const [form, setForm] = useState(empty);
  const [current, setCurrent] = useState<App | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // При редактировании подгружаем данные приложения по id и заполняем форму.
  useEffect(() => {
    if (appId === null) {
      setForm(empty);
      setCurrent(null);
      return;
    }
    getAdminApp(appId)
      .then((app) => {
        setCurrent(app);
        setForm({
          name: app.name,
          slug: app.slug,
          description: app.description,
          category: app.category,
        });
      })
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Не удалось загрузить"),
      );
  }, [appId]);

  function update(field: keyof typeof empty) {
    return (value: string) => setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (appId === null) {
        await createApp(form);
      } else {
        await updateApp(appId, form);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось сохранить");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.card}>
      <h2 className={styles.title}>
        {appId === null ? "Новое приложение" : "Редактирование"}
      </h2>

      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.label}>
          Название
          <input
            className={styles.input}
            value={form.name}
            onChange={(e) => update("name")(e.target.value)}
            required
          />
        </label>

        <label className={styles.label}>
          Slug
          <input
            className={styles.input}
            value={form.slug}
            onChange={(e) => update("slug")(e.target.value)}
            required
          />
        </label>

        <label className={styles.label}>
          Категория
          <input
            className={styles.input}
            value={form.category}
            onChange={(e) => update("category")(e.target.value)}
          />
        </label>

        <label className={styles.label}>
          Описание
          <textarea
            className={styles.textarea}
            rows={3}
            value={form.description}
            onChange={(e) => update("description")(e.target.value)}
          />
        </label>

        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.buttons}>
          <button className={styles.save} type="submit" disabled={busy}>
            {busy ? "Сохраняем…" : "Сохранить"}
          </button>
          <button className={styles.cancel} type="button" onClick={onCancel}>
            Отмена
          </button>
        </div>
      </form>

      {/* Загрузка картинок доступна только для уже созданного приложения. */}
      {current && <ImageUploader app={current} onChange={setCurrent} />}
    </div>
  );
}
