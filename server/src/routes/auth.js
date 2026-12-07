const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { pool } = require('../db');
const { wrap, requireAuth, signToken } = require('../middleware');
const { sendResetCode } = require('../services');

const router = express.Router();

const cleanEmail = (value) => String(value || '').trim().toLowerCase();
const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

router.post(
  '/register',
  wrap(async (req, res) => {
    const name = String(req.body.name || '').trim();
    const email = cleanEmail(req.body.email);
    const password = String(req.body.password || '');
    if (name.length < 2) return res.status(400).json({ error: 'Informe seu nome.' });
    if (!validEmail(email)) return res.status(400).json({ error: 'E-mail inválido.' });
    if (password.length < 6) {
      return res.status(400).json({ error: 'A senha precisa ter ao menos 6 caracteres.' });
    }
    const hash = await bcrypt.hash(password, 10);
    try {
      const { rows } = await pool.query(
        `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
         RETURNING id, name, email, role`,
        [name, email, hash]
      );
      res.status(201).json({ token: signToken(rows[0]), user: rows[0] });
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({ error: 'Este e-mail já está cadastrado.' });
      }
      throw err;
    }
  })
);

router.post(
  '/login',
  wrap(async (req, res) => {
    const email = cleanEmail(req.body.email);
    const password = String(req.body.password || '');
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
    }
    const publicUser = { id: user.id, name: user.name, email: user.email, role: user.role };
    res.json({ token: signToken(publicUser), user: publicUser });
  })
);

router.get(
  '/me',
  requireAuth,
  wrap(async (req, res) => {
    res.json({ user: req.user });
  })
);

router.post(
  '/forgot',
  wrap(async (req, res) => {
    const email = cleanEmail(req.body.email);
    const { rows } = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (rows[0]) {
      const code = String(crypto.randomInt(100000, 1000000));
      const hash = await bcrypt.hash(code, 8);
      await pool.query(
        `INSERT INTO password_resets (user_id, code_hash, expires_at)
         VALUES ($1, $2, now() + interval '15 minutes')
         ON CONFLICT (user_id) DO UPDATE
         SET code_hash = EXCLUDED.code_hash, expires_at = EXCLUDED.expires_at`,
        [rows[0].id, hash]
      );
      await sendResetCode(email, code);
    }
    res.json({ ok: true });
  })
);

router.post(
  '/reset',
  wrap(async (req, res) => {
    const email = cleanEmail(req.body.email);
    const code = String(req.body.code || '').trim();
    const password = String(req.body.password || '');
    if (password.length < 6) {
      return res.status(400).json({ error: 'A senha precisa ter ao menos 6 caracteres.' });
    }
    const { rows } = await pool.query(
      `SELECT u.id, r.code_hash FROM users u
       JOIN password_resets r ON r.user_id = u.id
       WHERE u.email = $1 AND r.expires_at > now()`,
      [email]
    );
    if (!rows[0] || !(await bcrypt.compare(code, rows[0].code_hash))) {
      return res.status(400).json({ error: 'Código inválido ou expirado.' });
    }
    const hash = await bcrypt.hash(password, 10);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, rows[0].id]);
    await pool.query('DELETE FROM password_resets WHERE user_id = $1', [rows[0].id]);
    res.json({ ok: true });
  })
);

module.exports = router;
