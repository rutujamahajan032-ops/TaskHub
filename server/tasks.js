import express from "express";
import jwt from "jsonwebtoken";
import pool from "./db.js";

const router = express.Router();

// only logged-in users
router.use((req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ message: "Please login" });
  }
});

const run = async (res, sql, values) => {
  try {
    return (await pool.query(sql, values)).rows;
  } catch (error) {
    console.error(error.message);
    res.status(400).json({ message: "Invalid request" });
  }
};

router.get("/", async (req, res) => {
  const rows = await run(res, "SELECT * FROM tasks WHERE user_id=$1 ORDER BY id DESC", [req.userId]);
  if (rows) res.json(rows);
});

router.post("/", async (req, res) => {
  const { title, description } = req.body ?? {};
  const rows = await run(res, "INSERT INTO tasks (user_id, title, description) VALUES ($1,$2,$3) RETURNING *", [req.userId, title, description]);
  if (rows) res.status(201).json(rows[0]);
});

router.put("/:id", async (req, res) => {
  const { title, description, status } = req.body ?? {};
  const rows = await run(res, "UPDATE tasks SET title=COALESCE($1,title), description=COALESCE($2,description), status=COALESCE($3,status) WHERE id=$4 AND user_id=$5 RETURNING *", [title, description, status, req.params.id, req.userId]);
  if (rows) res.status(rows[0] ? 200 : 404).json(rows[0] ?? { message: "Task not found" });
});

router.delete("/:id", async (req, res) => {
  const rows = await run(res, "DELETE FROM tasks WHERE id=$1 AND user_id=$2 RETURNING id", [req.params.id, req.userId]);
  if (rows) res.status(rows[0] ? 200 : 404).json({ message: rows[0] ? "Deleted" : "Task not found" });
});

export default router;