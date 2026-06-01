const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ─── MySQL Connection ───────────────────────────────────────────────────────
const db = mysql.createConnection({
  host: "localhost",
  user: "root",         // ← change to your MySQL username
  password: "", // ← change to your MySQL password
  database: "crud_db",
});

db.connect((err) => {
  if (err) {
    console.error("❌ MySQL connection failed:", err.message);
    return;
  }
  console.log("✅ Connected to MySQL");

  // Auto-create table if it doesn't exist
  const createTable = `
    CREATE TABLE IF NOT EXISTS users (
      id        INT AUTO_INCREMENT PRIMARY KEY,
      name      VARCHAR(100) NOT NULL,
      email     VARCHAR(150) NOT NULL UNIQUE,
      phone     VARCHAR(20)  NOT NULL,
      age       INT          NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  db.query(createTable, (err) => {
    if (err) console.error("Table creation error:", err.message);
    else console.log("✅ Table 'users' ready");
  });
});

// ─── GET all users ───────────────────────────────────────────────────────────
app.get("/api/users", (req, res) => {
  db.query("SELECT * FROM users ORDER BY created_at DESC", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// ─── GET single user ─────────────────────────────────────────────────────────
app.get("/api/users/:id", (req, res) => {
  db.query("SELECT * FROM users WHERE id = ?", [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: "User not found" });
    res.json(results[0]);
  });
});

// ─── CREATE user ─────────────────────────────────────────────────────────────
app.post("/api/users", (req, res) => {
  const { name, email, phone, age } = req.body;

  if (!name || !email || !phone || !age) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const sql = "INSERT INTO users (name, email, phone, age) VALUES (?, ?, ?, ?)";
  db.query(sql, [name, email, phone, age], (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY")
        return res.status(409).json({ error: "Email already exists" });
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: result.insertId, name, email, phone, age });
  });
});

// ─── UPDATE user ─────────────────────────────────────────────────────────────
app.put("/api/users/:id", (req, res) => {
  const { name, email, phone, age } = req.body;

  if (!name || !email || !phone || !age) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const sql = "UPDATE users SET name=?, email=?, phone=?, age=? WHERE id=?";
  db.query(sql, [name, email, phone, age, req.params.id], (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY")
        return res.status(409).json({ error: "Email already exists" });
      return res.status(500).json({ error: err.message });
    }
    if (result.affectedRows === 0) return res.status(404).json({ error: "User not found" });
    res.json({ id: parseInt(req.params.id), name, email, phone, age });
  });
});

// ─── DELETE user ─────────────────────────────────────────────────────────────
app.delete("/api/users/:id", (req, res) => {
  db.query("DELETE FROM users WHERE id = ?", [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ error: "User not found" });
    res.json({ message: "User deleted successfully" });
  });
});

// ─── Start server ─────────────────────────────────────────────────────────────
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});