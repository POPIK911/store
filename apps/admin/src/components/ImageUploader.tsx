import { useState, type ChangeEvent } from "react";
import {
  deleteScreenshot,
  uploadCover,
  uploadScreenshots,
  type App,
} from "@ministore/api";
import styles from "./ImageUploader.module.css";

type Props = {
  app: App;
  onChange: (app: App) => void;
};

export function ImageUploader({ app, onChange }: Props) {
  // Локальное превью выбранной обложки — показываем до отправки на сервер.
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCover(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverPreview(URL.createObjectURL(file)); // мгновенное превью в браузере
    setError(null);
    setBusy(true);
    try {
      const updated = await uploadCover(app.id, file);
      onChange(updated);
      setCoverPreview(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось загрузить");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  async function handleScreenshots(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    setError(null);
    setBusy(true);
    try {
      const updated = await uploadScreenshots(app.id, files);
      onChange(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось загрузить");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  async function handleDeleteShot(shotId: string) {
    setBusy(true);
    try {
      const updated = await deleteScreenshot(app.id, shotId);
      onChange(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось удалить");
    } finally {
      setBusy(false);
    }
  }

  const coverSrc = coverPreview ?? app.cover;

  return (
    <div className={styles.wrap}>
      <div className={styles.block}>
        <h3 className={styles.heading}>Обложка</h3>
        <div className={styles.coverRow}>
          {coverSrc ? (
            <img className={styles.coverImg} src={coverSrc} alt="Обложка" />
          ) : (
            <div className={styles.coverPlaceholder}>нет обложки</div>
          )}
          <label className={styles.fileBtn}>
            Выбрать файл
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={handleCover}
              disabled={busy}
            />
          </label>
        </div>
      </div>

      <div className={styles.block}>
        <h3 className={styles.heading}>Скриншоты</h3>
        <div className={styles.shots}>
          {app.screenshots.map((shot) => (
            <div key={shot.id} className={styles.shot}>
              <img src={shot.url} alt="Скриншот" />
              <button
                type="button"
                className={styles.shotDelete}
                onClick={() => handleDeleteShot(shot.id)}
                disabled={busy}
                aria-label="Удалить скриншот"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <label className={styles.fileBtn}>
          Добавить скриншоты
          <input
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={handleScreenshots}
            disabled={busy}
          />
        </label>
      </div>

      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}
