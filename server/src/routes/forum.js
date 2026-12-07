const express = require('express');
const { pool } = require('../db');
const { wrap, requireAuth } = require('../middleware');

const router = express.Router();
router.use(requireAuth);

const MAX_TEXT = 1000;

const readText = (value) => String(value || '').trim().slice(0, MAX_TEXT);

router.get(
  '/posts',
  wrap(async (req, res) => {
    const { rows } = await pool.query(
      `SELECT p.id, p.body, p.created_at, p.user_id, u.name AS author,
        (SELECT COUNT(*) FROM post_likes l WHERE l.post_id = p.id)::int AS likes,
        (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id)::int AS comments,
        EXISTS (SELECT 1 FROM post_likes l WHERE l.post_id = p.id AND l.user_id = $1) AS liked
       FROM posts p JOIN users u ON u.id = p.user_id
       ORDER BY p.created_at DESC
       LIMIT 50`,
      [req.user.id]
    );
    res.json(rows);
  })
);

router.post(
  '/posts',
  wrap(async (req, res) => {
    const body = readText(req.body.body);
    if (!body) return res.status(400).json({ error: 'Escreva algo antes de enviar.' });
    const { rows } = await pool.query(
      'INSERT INTO posts (user_id, body) VALUES ($1, $2) RETURNING id',
      [req.user.id, body]
    );
    res.status(201).json({ id: rows[0].id });
  })
);

router.delete(
  '/posts/:id',
  wrap(async (req, res) => {
    const result = await pool.query(
      `DELETE FROM posts WHERE id = $1 AND ($2 OR user_id = $3)`,
      [Number(req.params.id), req.user.role === 'admin', req.user.id]
    );
    if (!result.rowCount) return res.status(403).json({ error: 'Não foi possível apagar.' });
    res.json({ ok: true });
  })
);

router.post(
  '/posts/:id/like',
  wrap(async (req, res) => {
    const postId = Number(req.params.id);
    const removed = await pool.query(
      'DELETE FROM post_likes WHERE post_id = $1 AND user_id = $2',
      [postId, req.user.id]
    );
    if (!removed.rowCount) {
      await pool.query(
        'INSERT INTO post_likes (post_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [postId, req.user.id]
      );
    }
    const { rows } = await pool.query(
      'SELECT COUNT(*)::int AS likes FROM post_likes WHERE post_id = $1',
      [postId]
    );
    res.json({ liked: !removed.rowCount, likes: rows[0].likes });
  })
);

router.get(
  '/posts/:id/comments',
  wrap(async (req, res) => {
    const { rows } = await pool.query(
      `SELECT c.id, c.body, c.created_at, c.user_id, u.name AS author,
        (SELECT COUNT(*) FROM comment_likes l WHERE l.comment_id = c.id)::int AS likes,
        EXISTS (SELECT 1 FROM comment_likes l WHERE l.comment_id = c.id AND l.user_id = $2) AS liked
       FROM comments c JOIN users u ON u.id = c.user_id
       WHERE c.post_id = $1
       ORDER BY c.created_at ASC`,
      [Number(req.params.id), req.user.id]
    );
    res.json(rows);
  })
);

router.post(
  '/posts/:id/comments',
  wrap(async (req, res) => {
    const body = readText(req.body.body);
    if (!body) return res.status(400).json({ error: 'Escreva algo antes de enviar.' });
    const post = await pool.query('SELECT id FROM posts WHERE id = $1', [Number(req.params.id)]);
    if (!post.rows[0]) return res.status(404).json({ error: 'Tópico não encontrado.' });
    const { rows } = await pool.query(
      'INSERT INTO comments (post_id, user_id, body) VALUES ($1, $2, $3) RETURNING id',
      [post.rows[0].id, req.user.id, body]
    );
    res.status(201).json({ id: rows[0].id });
  })
);

router.delete(
  '/comments/:id',
  wrap(async (req, res) => {
    const result = await pool.query(
      `DELETE FROM comments WHERE id = $1 AND ($2 OR user_id = $3)`,
      [Number(req.params.id), req.user.role === 'admin', req.user.id]
    );
    if (!result.rowCount) return res.status(403).json({ error: 'Não foi possível apagar.' });
    res.json({ ok: true });
  })
);

router.post(
  '/comments/:id/like',
  wrap(async (req, res) => {
    const commentId = Number(req.params.id);
    const removed = await pool.query(
      'DELETE FROM comment_likes WHERE comment_id = $1 AND user_id = $2',
      [commentId, req.user.id]
    );
    if (!removed.rowCount) {
      await pool.query(
        'INSERT INTO comment_likes (comment_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [commentId, req.user.id]
      );
    }
    const { rows } = await pool.query(
      'SELECT COUNT(*)::int AS likes FROM comment_likes WHERE comment_id = $1',
      [commentId]
    );
    res.json({ liked: !removed.rowCount, likes: rows[0].likes });
  })
);

module.exports = router;
