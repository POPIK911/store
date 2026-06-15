# MiniStore — учебная витрина приложений

Монорепа, вдохновлённая магазином RuStore. Состоит из трёх фронтендов и
учебного бэкенда. Реализованы все воркшопы 1–12: витрина с поиском и
фильтрами, админка с полным CRUD и загрузкой картинок, лендинг на Next.js с
SSR, общий API-слой, TypeScript, MobX и инструменты качества кода.

## Структура

```
.
├── apps/
│   ├── storefront/   витрина  (React + TS + MobX + CSS Modules)
│   ├── admin/        админка  (React + TS, регистрация/вход, CRUD, загрузка файлов)
│   └── landing/      лендинг  (Next.js App Router + SSR, данные из API)
├── packages/
│   └── api/          @ministore/api — общий слой работы с сервером
├── server/           учебный бэкенд на Express (auth, CRUD, upload)
├── eslint.config.js  ESLint
├── .prettierrc       Prettier
└── .stylelintrc.json Stylelint
```

## Запуск

```bash
npm install          # установить зависимости всех workspace
npm run dev          # поднять сразу всё: сервер + 3 фронтенда
```

Адреса:

| Что     | URL                   |
| ------- | --------------------- |
| Бэкенд  | http://localhost:4000 |
| Витрина | http://localhost:3000 |
| Админка | http://localhost:3001 |
| Лендинг | http://localhost:3002 |

Можно поднимать по отдельности:

```bash
npm run server       # только бэкенд
npm run storefront   # только витрина
npm run admin        # только админка
npm run landing      # только лендинг
```

## Бэкенд

Маленький Express-сервер. Данные хранятся в `server/db.json` (создаётся
автоматически из сидов при первом запуске), загруженные файлы — в
`server/uploads/`. CORS включён.

Эндпоинты:

- `POST /auth/register` — регистрация (сервер сам назначает роль `editor`)
- `POST /auth/login` — вход, возвращает `{ user, token }`
- `GET /apps` — публичный список приложений (для витрины)
- `GET /admin/apps` — список для админки (нужен токен)
- `GET /admin/apps/:id` — одно приложение
- `POST /admin/apps` — создание
- `PATCH /admin/apps/:id` — редактирование
- `DELETE /admin/apps/:id` — удаление
- `POST /admin/apps/:id/cover` — загрузка обложки (multipart)
- `POST /admin/apps/:id/screenshots` — загрузка скриншотов (multipart)
- `DELETE /admin/apps/:id/screenshots/:shotId` — удаление скриншота

Защищённые ручки требуют заголовок `Authorization: Bearer <token>`.

## Инструменты качества

```bash
npm run format       # отформатировать всё Prettier-ом
npm run lint         # проверить TS/TSX через ESLint
npm run lint:css     # проверить CSS через Stylelint
npm run check        # всё сразу (format:check + lint + lint:css)
```
