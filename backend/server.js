// backend/server.js
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const mysql = require("mysql2");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// MySQL Connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "123456",  // Your password
  database: "feedback_db"
});

db.connect(err => {
  if (err) {
    console.error("Connection failed:", err);
    return;
  }
  console.log("Connected to MySQL Database");
});

// Create table
db.query(`
  CREATE TABLE IF NOT EXISTS feedback (
    id INT AUTO_INCREMENT PRIMARY KEY,
    studentName VARCHAR(100) NOT NULL,
    courseCode VARCHAR(50) NOT NULL,
    comments TEXT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5)
  )
`, (err) => {
  if (err) console.error("Table error:", err);
  else console.log("Feedback table ready");
});

// POST: Add feedback
app.post("/feedback", (req, res) => {
  const { studentName, courseCode, comments, rating } = req.body;

  if (!studentName || !courseCode || !comments || rating < 1 || rating > 5) {
    return res.status(400).json({ error: "Invalid data" });
  }

  const sql = "INSERT INTO feedback (studentName, courseCode, comments, rating) VALUES (?, ?, ?, ?)";
  db.query(sql, [studentName, courseCode, comments, rating], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Feedback added", id: result.insertId });
  });
});

// GET: All feedback
app.get("/feedback", (req, res) => {
  db.query("SELECT * FROM feedback ORDER BY id DESC", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// DELETE: Remove feedback (FIXED)
app.delete("/feedback/:id", (req, res) => {
  const id = parseInt(req.params.id);
  if (!id || id <= 0) {
    return res.status(400).json({ error: "Invalid ID" });
  }

  console.log("Deleting feedback ID:", id);  // Debug

  const sql = "DELETE FROM feedback WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("Delete error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Feedback not found" });
    }
    res.json({ message: "Deleted successfully" });
  });
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});