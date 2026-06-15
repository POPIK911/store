import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import multer from "multer";
import { nanoid } from "nanoid";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, "db.json");
const UPLOADS_DIR = join(__dirname, "uploads");

if (!existsSync(UPLOADS_DIR)) mkdirSync(UPLOADS_DIR, { recursive: true });

// --- Tiny JSON "database" -------------------------------------------------

const seed = {
  users: [],
  apps: [], // каталог пустой — позиции добавляются через админку
};

function loadDb() {
  if (!existsSync(DB_PATH)) {
    writeFileSync(DB_PATH, JSON.stringify(seed, null, 2));
    return structuredClone(seed);
  }
  return JSON.parse(readFileSync(DB_PATH, "utf-8"));
}

function saveDb(db) {
  writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

let db = loadDb();

function nextAppId() {
  return db.apps.reduce((max, a) => Math.max(max, a.id), 0) + 1;
}

// --- App setup ------------------------------------------------------------

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(UPLOADS_DIR));

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (_req, file, cb) => {
    const ext = file.originalname.split(".").pop();
    cb(null, `${nanoid(10)}.${ext}`);
  },
});
const upload = multer({ storage });

function fileUrl(req, filename) {
  return `${req.protocol}://${req.get("host")}/uploads/${filename}`;
}

// --- Auth -----------------------------------------------------------------
// Tokens are intentionally trivial (this is a learning backend, not prod).

function tokenFor(user) {
  return Buffer.from(`${user.id}:${user.email}`).toString("base64");
}

function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.replace(/^Bearer\s+/i, "");
  const id = Number(
    Buffer.from(token, "base64").toString("utf-8").split(":")[0],
  );
  const user = db.users.find((u) => u.id === id);
  if (!user) return res.status(401).json({ message: "Не авторизован" });
  req.user = user;
  next();
}

app.post("/auth/register", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "Нужны email и пароль" });
  }
  if (db.users.some((u) => u.email === email)) {
    return res.status(409).json({ message: "Пользователь уже существует" });
  }
  const user = {
    id: db.users.reduce((max, u) => Math.max(max, u.id), 0) + 1,
    email,
    password,
    role: "editor", // сервер сам назначает роль
  };
  db.users.push(user);
  saveDb(db);
  const safe = { id: user.id, email: user.email, role: user.role };
  res.status(201).json({ user: safe, token: tokenFor(user) });
});

app.post("/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  const user = db.users.find(
    (u) => u.email === email && u.password === password,
  );
  if (!user)
    return res.status(401).json({ message: "Неверный email или пароль" });
  const safe = { id: user.id, email: user.email, role: user.role };
  res.json({ user: safe, token: tokenFor(user) });
});

// --- Public storefront API ------------------------------------------------

app.get("/apps", (_req, res) => {
  res.json(db.apps);
});

// --- Admin API (protected) ------------------------------------------------

app.get("/admin/apps", auth, (_req, res) => {
  res.json(db.apps);
});

app.get("/admin/apps/:id", auth, (req, res) => {
  const item = db.apps.find((a) => a.id === Number(req.params.id));
  if (!item) return res.status(404).json({ message: "Не найдено" });
  res.json(item);
});

app.post("/admin/apps", auth, (req, res) => {
  const { name, slug, description, category } = req.body || {};
  if (!name || !slug) {
    return res.status(400).json({ message: "Нужны название и slug" });
  }
  const item = {
    id: nextAppId(),
    name,
    slug,
    description: description || "",
    category: category || "Прочее",
    icon: "📦",
    rating: 0,
    cover: null,
    screenshots: [],
  };
  db.apps.push(item);
  saveDb(db);
  res.status(201).json(item);
});

app.patch("/admin/apps/:id", auth, (req, res) => {
  const item = db.apps.find((a) => a.id === Number(req.params.id));
  if (!item) return res.status(404).json({ message: "Не найдено" });
  const { name, slug, description, category } = req.body || {};
  if (name !== undefined) item.name = name;
  if (slug !== undefined) item.slug = slug;
  if (description !== undefined) item.description = description;
  if (category !== undefined) item.category = category;
  saveDb(db);
  res.json(item);
});

app.delete("/admin/apps/:id", auth, (req, res) => {
  const idx = db.apps.findIndex((a) => a.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ message: "Не найдено" });
  db.apps.splice(idx, 1);
  saveDb(db);
  res.status(204).end();
});

// --- File uploads ---------------------------------------------------------

app.post("/admin/apps/:id/cover", auth, upload.single("cover"), (req, res) => {
  const item = db.apps.find((a) => a.id === Number(req.params.id));
  if (!item) return res.status(404).json({ message: "Не найдено" });
  if (!req.file) return res.status(400).json({ message: "Файл не передан" });
  item.cover = fileUrl(req, req.file.filename);
  saveDb(db);
  res.json(item);
});

app.post(
  "/admin/apps/:id/screenshots",
  auth,
  upload.array("screenshots", 10),
  (req, res) => {
    const item = db.apps.find((a) => a.id === Number(req.params.id));
    if (!item) return res.status(404).json({ message: "Не найдено" });
    const files = req.files || [];
    for (const f of files) {
      item.screenshots.push({ id: nanoid(8), url: fileUrl(req, f.filename) });
    }
    saveDb(db);
    res.json(item);
  },
);

app.delete("/admin/apps/:id/screenshots/:shotId", auth, (req, res) => {
  const item = db.apps.find((a) => a.id === Number(req.params.id));
  if (!item) return res.status(404).json({ message: "Не найдено" });
  item.screenshots = item.screenshots.filter((s) => s.id !== req.params.shotId);
  saveDb(db);
  res.json(item);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`MiniStore backend → http://localhost:${PORT}`);
});
