const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

// Database connection (Render sets DATABASE_URL)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// Get attendance for a committee
app.get("/api/attendance/:committee", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, delegate, day1, day2 FROM attendance WHERE committee = $1",
      [req.params.committee]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save attendance for a committee
app.post("/api/attendance/:committee", async (req, res) => {
  try {
    const updates = req.body;
    const client = await pool.connect();

    for (const u of updates) {
      await client.query(
        "UPDATE attendance SET day1 = $1, day2 = $2 WHERE id = $3",
        [u.day1, u.day2, u.id]
      );
    }

    client.release();
    res.json({ status: "ok" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Export CSV
app.get("/api/export", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM attendance ORDER BY committee, delegate");
    let csv = "Committee,Delegate,Day 1,Day 2\n";
    result.rows.forEach((r) => {
      csv += `${r.committee},${r.delegate},${r.day1 ? "Present" : "Absent"},${r.day2 ? "Present" : "Absent"}\n`;
    });

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=attendance.csv");
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
