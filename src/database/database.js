// src/database/database.js
import { openDatabaseSync } from "expo-sqlite";

// Open database
const db = openDatabaseSync("campusNews.db");

// Initialize database
export const initDatabase = async () => {
  try {
    // Users table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // News table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS news (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        content TEXT NOT NULL,
        image TEXT,
        date TEXT NOT NULL,
        urgent INTEGER DEFAULT 0,
        author TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Default admin
    await db.runAsync(
      `INSERT OR IGNORE INTO users (id, name, email, password, role)
       VALUES (?, ?, ?, ?, ?)`,
      [1, "Admin User", "admin@campus.edu", "admin123", "admin"]
    );

    // Default user
    await db.runAsync(
      `INSERT OR IGNORE INTO users (id, name, email, password, role)
       VALUES (?, ?, ?, ?, ?)`,
      [2, "John Student", "user@campus.edu", "user123", "user"]
    );

    // Sample news
    await db.runAsync(
      `INSERT OR IGNORE INTO news
        (id, title, category, content, image, date, urgent, author)
       VALUES
        (?, ?, ?, ?, ?, ?, ?, ?),
        (?, ?, ?, ?, ?, ?, ?, ?),
        (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        1, "Annual Science Fair 2024", "events",
        "Join us for the biggest science fair of the year...",
        "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&h=400&fit=crop",
        "2024-10-20", 1, "Admin",

        2, "Midterm Exam Schedule", "academics",
        "The midterm examination schedule for all departments...",
        "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&h=400&fit=crop",
        "2024-10-18", 1, "Admin",

        3, "Basketball Championship Win", "sports",
        "Our varsity basketball team secured first place...",
        "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&h=400&fit=crop",
        "2024-10-17", 0, "Admin"
      ]
    );

    console.log("🎉 Database initialized!");
  } catch (err) {
    console.log("❌ DB Init Error:", err);
  }
};

// LOGIN
export const loginUser = async (email, password) => {
  try {
    const result = await db.getFirstAsync(
      "SELECT * FROM users WHERE email = ? AND password = ?",
      [email, password]
    );

    if (result) return result;
    throw "Invalid credentials";
  } catch (err) {
    throw err;
  }
};

// REGISTER
export const registerUser = async (name, email, password, role = "user") => {
  try {
    const result = await db.runAsync(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, password, role]
    );
    return result.lastInsertRowId;
  } catch (err) {
    throw err;
  }
};

// ALL USERS
export const getAllUsers = async () => {
  try {
    return await db.getAllAsync(
      "SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC"
    );
  } catch (err) {
    throw err;
  }
};

// ALL NEWS
export const getAllNews = async () => {
  try {
    return await db.getAllAsync("SELECT * FROM news ORDER BY created_at DESC");
  } catch (err) {
    throw err;
  }
};

// CREATE NEWS
export const createNews = async (data) => {
  try {
    const { title, category, content, image, date, urgent, author } = data;

    const result = await db.runAsync(
      "INSERT INTO news (title, category, content, image, date, urgent, author) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [title, category, content, image || "", date, urgent ? 1 : 0, author]
    );

    return result.lastInsertRowId;
  } catch (err) {
    throw err;
  }
};

// UPDATE NEWS
export const updateNews = async (id, data) => {
  try {
    const { title, category, content, image, date, urgent } = data;

    return await db.runAsync(
      "UPDATE news SET title=?, category=?, content=?, image=?, date=?, urgent=? WHERE id=?",
      [title, category, content, image || "", date, urgent ? 1 : 0, id]
    );
  } catch (err) {
    throw err;
  }
};

// DELETE NEWS
export const deleteNews = async (id) => {
  try {
    return await db.runAsync("DELETE FROM news WHERE id=?", [id]);
  } catch (err) {
    throw err;
  }
};

// SEARCH
export const searchNews = async (query) => {
  try {
    return await db.getAllAsync(
      "SELECT * FROM news WHERE title LIKE ? OR content LIKE ? ORDER BY created_at DESC",
      [`%${query}%`, `%${query}%`]
    );
  } catch (err) {
    throw err;
  }
};

// CATEGORY FILTER
export const getNewsByCategory = async (cat) => {
  try {
    return await db.getAllAsync(
      "SELECT * FROM news WHERE category = ? ORDER BY created_at DESC",
      [cat]
    );
  } catch (err) {
    throw err;
  }
};

// src/database/database.js - Replace the getUrgentNews function with this:
export const getUrgentNews = async () => {
  try {
    return await db.getAllAsync(
      "SELECT * FROM news WHERE urgent = 1 ORDER BY created_at DESC"
    );
  } catch (error) {
    console.error('Error getting urgent news:', error);
    return [];
  }
};

export default db;
