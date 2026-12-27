import "dotenv/config";
import express from "express";
import cors from "cors";
import pool from "./db.js";
import authRoutes from "./auth.js";
import taskRoutes from "./tasks.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/tasks",taskRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to TaskHub API!");
});

app.get("/api/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({ success: true, message: "PostgreSQL connected successfully!", time: result.rows[0].now });
  } catch (error) {
    console.error("Database error:", error.message);
    res.status(500).json({ success: false, message: "Database connection failed" });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`TaskHub server running on port ${PORT}`);
});