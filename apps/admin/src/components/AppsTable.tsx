import type { App } from "@ministore/api";
import styles from "./AppsTable.module.css";

type Props = {
  apps: App[];
  onEdit: (app: App) => void;
  onDelete: (app: App) => void;
};

export function AppsTable({ apps, onEdit, onDelete }: Props) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>ID</th>
          <th>Обложка</th>
          <th>Название</th>
          <th>Slug</th>
          <th>Категория</th>
          <th>Рейтинг</th>
          <th className={styles.actionsHead}>Действия</th>
        </tr>
      </thead>
      <tbody>
        {apps.map((app) => (
          <tr key={app.id}>
            <td>{app.id}</td>
            <td>
              {app.cover ? (
                <img className={styles.cover} src={app.cover} alt={app.name} />
              ) : (
                <span className={styles.icon}>{app.icon}</span>
              )}
            </td>
            <td className={styles.name}>{app.name}</td>
            <td className={styles.muted}>{app.slug}</td>
            <td>{app.category}</td>
            <td>{app.rating.toFixed(1)}</td>
            <td>
              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.edit}
                  onClick={() => onEdit(app)}
                >
                  Редактировать
                </button>
                <button
                  type="button"
                  className={styles.delete}
                  onClick={() => onDelete(app)}
                >
                  Удалить
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
