import sqlite3 from "sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const db = new sqlite3.Database(path.join(__dirname, "database.sqlite"));

export function initDb() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        subtitle TEXT,
        category TEXT NOT NULL,
        price_cents INTEGER NOT NULL DEFAULT 0,
        variations_json TEXT,
        image_url TEXT,
        gallery_json TEXT,
        description TEXT,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        rating INTEGER NOT NULL,
        text TEXT NOT NULL,
        is_approved INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT,
        email TEXT,
        message TEXT NOT NULL,
        created_at TEXT NOT NULL
      )
    `);

    // light migration: add variations_json if DB already existed
    addColumnIfMissing("products", "variations_json", "TEXT");

    seedIfEmpty();
  });
}

function addColumnIfMissing(table, col, type) {
  db.all(`PRAGMA table_info(${table})`, (err, rows) => {
    if (err) return;
    const exists = rows.some((r) => r.name === col);
    if (exists) return;
    db.run(`ALTER TABLE ${table} ADD COLUMN ${col} ${type}`);
  });
}

function seedIfEmpty() {
  db.get("SELECT COUNT(*) as c FROM products", (err, row) => {
    if (err) return console.error(err);
    if (row.c > 0) return;

    const now = new Date().toISOString();

    const seed = [
      // PAPELARIA
      {
        title: "Caderno Universitário 10 matérias",
        subtitle: "Capa dura • 200 folhas",
        category: "Papelaria",
        price_cents: 2890,
        variations: [],
        image_url: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?auto=format&fit=crop&w=1200&q=80",
        gallery: [
          "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=80",
        ],
        description: "Caderno universitário resistente, ideal para escola e faculdade.",
      },
      {
        title: "Kit Marca-texto Pastel",
        subtitle: "6 cores • ponta chanfrada",
        category: "Papelaria",
        price_cents: 1790,
        variations: [],
        image_url: "https://images.unsplash.com/photo-1585338447935-7db7b646457a?auto=format&fit=crop&w=1200&q=80",
        gallery: [
          "https://images.unsplash.com/photo-1585338447935-7db7b646457a?auto=format&fit=crop&w=1200&q=80",
        ],
        description: "Marca-texto em cores suaves, perfeito para estudos e organização.",
      },

      // PRESENTES
      {
        title: "Cesta Dia dos Namorados",
        subtitle: "Personalizável",
        category: "Presentes",
        price_cents: 12990,
        variations: [
          { name: "P (simples)", price: 9990 },
          { name: "M (com chocolates)", price: 12990 },
          { name: "G (com caneca + fotos)", price: 16990 },
        ],
        image_url: "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1200&q=80",
        gallery: [
          "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1513883049090-d0b7439799bf?auto=format&fit=crop&w=1200&q=80",
        ],
        description: "Cestas temáticas para datas especiais. Montamos do seu jeito.",
      },
      {
        title: "Cesta Dia das Mães",
        subtitle: "Café da manhã + carinho",
        category: "Presentes",
        price_cents: 14990,
        variations: [
          { name: "Tradicional", price: 14990 },
          { name: "Premium", price: 19990 },
        ],
        image_url: "https://images.unsplash.com/photo-1542990253-fd1c9dfe4f52?auto=format&fit=crop&w=1200&q=80",
        gallery: [
          "https://images.unsplash.com/photo-1542990253-fd1c9dfe4f52?auto=format&fit=crop&w=1200&q=80",
        ],
        description: "Cesta com itens selecionados. Opções e personalização disponíveis.",
      },

      // FOTOGRAFIA
      {
        title: "Revelação de Fotos",
        subtitle: "Vários tamanhos e valores",
        category: "Fotografia",
        price_cents: 0,
        variations: [
          { name: "10x15", price: 200 },
          { name: "15x21", price: 400 },
          { name: "20x30", price: 800 },
        ],
        image_url: "https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=1200&q=80",
        gallery: [
          "https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1504208434309-cb69f4fe52b0?auto=format&fit=crop&w=1200&q=80",
        ],
        description: "Revelação com ótima qualidade. Escolha o tamanho e consulte prazo.",
      },
      {
        title: "Moldura / Quadro",
        subtitle: "Opções de tamanho e acabamento",
        category: "Fotografia",
        price_cents: 0,
        variations: [
          { name: "A4", price: 2990 },
          { name: "A3", price: 4990 },
          { name: "30x40", price: 6990 },
        ],
        image_url: "https://images.unsplash.com/photo-1501534666287-3d4c4f2990d8?auto=format&fit=crop&w=1200&q=80",
        gallery: [
          "https://images.unsplash.com/photo-1501534666287-3d4c4f2990d8?auto=format&fit=crop&w=1200&q=80",
        ],
        description: "Quadros e molduras para decorar e eternizar momentos.",
      },

      // ELETRÔNICOS
      {
        title: "Película de Celular",
        subtitle: "Aplicação na hora",
        category: "Eletronicos",
        price_cents: 1990,
        variations: [
          { name: "Película comum", price: 1990 },
          { name: "Película 3D", price: 2990 },
        ],
        image_url: "https://images.unsplash.com/photo-1512499617640-c2f999098c01?auto=format&fit=crop&w=1200&q=80",
        gallery: [
          "https://images.unsplash.com/photo-1512499617640-c2f999098c01?auto=format&fit=crop&w=1200&q=80",
        ],
        description: "Proteja sua tela. Consulte modelos compatíveis.",
      },
      {
        title: "Carregador USB-C",
        subtitle: "Rápido e seguro",
        category: "Eletronicos",
        price_cents: 4990,
        variations: [
          { name: "20W", price: 4990 },
          { name: "30W", price: 6990 },
        ],
        image_url: "https://images.unsplash.com/photo-1583863788434-e58a36330d5f?auto=format&fit=crop&w=1200&q=80",
        gallery: [
          "https://images.unsplash.com/photo-1583863788434-e58a36330d5f?auto=format&fit=crop&w=1200&q=80",
        ],
        description: "Carregadores e cabos para o dia a dia. Consulte estoque.",
      },
    ];

    const stmt = db.prepare(`
      INSERT INTO products (title, subtitle, category, price_cents, variations_json, image_url, gallery_json, description, is_active, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);

    for (const p of seed) {
      stmt.run(
        p.title,
        p.subtitle,
        p.category,
        Number(p.price_cents || 0),
        JSON.stringify(Array.isArray(p.variations) ? p.variations : []),
        p.image_url,
        JSON.stringify(Array.isArray(p.gallery) ? p.gallery : []),
        p.description,
        now
      );
    }
    stmt.finalize();

    // seed reviews approved
    const rstmt = db.prepare(`
      INSERT INTO reviews (name, rating, text, is_approved, created_at)
      VALUES (?, ?, ?, 1, ?)
    `);
    rstmt.run("Ana", 5, "Atendimento rápido e produtos de qualidade.", now);
    rstmt.run("Bruno", 5, "Ótima experiência, recomendo.", now);
    rstmt.run("Camila", 4, "Tudo organizado e atendimento bem humano.", now);
    rstmt.finalize();

    console.log("DB seeded ✅");
  });
}
