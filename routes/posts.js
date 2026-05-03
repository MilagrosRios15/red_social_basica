const express = require("express");
const router = express.Router();

const pool = require("../db");
const auth = require("../middleware/auth");

// =========================
// USERS DEBUG
// =========================
router.get("/users", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, username, email, created_at
      FROM users
    `);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =========================
// POSTS LISTAR
// =========================
router.get("/posts", auth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        p.id,
        p.content,
        p.likes_count,
        p.created_at,
        p.user_id,
        u.username
      FROM posts p
      JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
    `);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =========================
// POST BY ID
// =========================
router.get("/posts/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT 
        p.id,
        p.content,
        p.likes_count,
        p.user_id,
        p.created_at,
        u.username
      FROM posts p
      JOIN users u ON p.user_id = u.id
      WHERE p.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Post no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =========================
// PROFILE
// =========================
router.get("/profile", auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(`
      SELECT 
        u.id,
        u.username,
        COUNT(DISTINCT p.id) AS posts,
        COUNT(DISTINCT f1.follower_id) AS followers,
        COUNT(DISTINCT f2.following_id) AS following
      FROM users u
      LEFT JOIN posts p ON p.user_id = u.id
      LEFT JOIN followers f1 ON f1.following_id = u.id
      LEFT JOIN followers f2 ON f2.follower_id = u.id
      WHERE u.id = $1
      GROUP BY u.id
    `, [userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =========================
// CREATE POST
// =========================
router.post("/posts", auth, async (req, res) => {
  try {
    const { content } = req.body;
    const user_id = req.user.id;

    if (!content) {
      return res.status(400).json({ error: "Contenido requerido" });
    }

    const result = await pool.query(
      "INSERT INTO posts(user_id, content) VALUES ($1, $2) RETURNING *",
      [user_id, content]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =========================
// UPDATE POST
// =========================
router.put("/posts/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    const post = await pool.query("SELECT * FROM posts WHERE id = $1", [id]);

    if (post.rows.length === 0) {
      return res.status(404).json({ error: "Post no encontrado" });
    }

    if (post.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: "No autorizado" });
    }

    const result = await pool.query(
      "UPDATE posts SET content = $1 WHERE id = $2 RETURNING *",
      [content, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =========================
// DELETE POST
// =========================
router.delete("/posts/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;

    const post = await pool.query("SELECT * FROM posts WHERE id = $1", [id]);

    if (post.rows.length === 0) {
      return res.status(404).json({ error: "Post no encontrado" });
    }

    if (post.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: "No autorizado" });
    }

    await pool.query("DELETE FROM posts WHERE id = $1", [id]);

    res.json({ message: "Post eliminado" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =========================
// LIKES
// =========================
router.post("/likes/:postId", auth, async (req, res) => {
  try {
    const { postId } = req.params;
    const user_id = req.user.id;

    const existing = await pool.query(
      "SELECT * FROM likes WHERE user_id = $1 AND post_id = $2",
      [user_id, postId]
    );

    if (existing.rows.length > 0) {
      await pool.query(
        "DELETE FROM likes WHERE user_id = $1 AND post_id = $2",
        [user_id, postId]
      );

      return res.json({ message: "Like eliminado" });
    }

    await pool.query(
      "INSERT INTO likes(user_id, post_id) VALUES ($1, $2)",
      [user_id, postId]
    );

    res.json({ message: "Like agregado" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// =========================
// FOLLOW
// =========================
router.post("/follow/:id", auth, async (req, res) => {
  try {
    const follower_id = req.user.id;
    const following_id = req.params.id;

    if (follower_id == following_id) {
      return res.status(400).json({ error: "No te podés seguir a vos mismo" });
    }

    await pool.query(
      "INSERT INTO followers (follower_id, following_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [follower_id, following_id]
    );

    res.json({ message: "Ahora sigues a este usuario" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
