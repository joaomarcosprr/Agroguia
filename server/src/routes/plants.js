const express = require('express');
const { pool } = require('../db');
const { wrap, requireAuth, requireAdmin } = require('../middleware');
const { uploadImage } = require('../services');

const router = express.Router();
router.use(requireAuth);

const TEXT_FIELDS = [
  'fertilization',
  'irrigation',
  'planting_method',
  'planting_season',
  'days_to_harvest',
  'how_to_grow',
  'pest_control',
];

function readPlant(body) {
  const name = String(body.name || '').trim();
  const fields = {};
  for (const key of TEXT_FIELDS) fields[key] = String(body[key] || '').trim();
  const varieties = Array.isArray(body.varieties)
    ? body.varieties
        .map((v) => ({
          name: String(v.name || '').trim(),
          description: String(v.description || '').trim(),
        }))
        .filter((v) => v.name)
    : [];
  return { name, fields, varieties };
}

async function saveVarieties(client, plantId, varieties) {
  await client.query('DELETE FROM varieties WHERE plant_id = $1', [plantId]);
  for (const v of varieties) {
    await client.query(
      'INSERT INTO varieties (plant_id, name, description) VALUES ($1, $2, $3)',
      [plantId, v.name, v.description]
    );
  }
}

router.get(
  '/',
  wrap(async (req, res) => {
    const { rows } = await pool.query('SELECT id, name, image_url FROM plants ORDER BY name');
    res.json(rows);
  })
);

router.get(
  '/:id',
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(404).json({ error: 'Plantio não encontrado.' });
    const plant = await pool.query('SELECT * FROM plants WHERE id = $1', [id]);
    if (!plant.rows[0]) return res.status(404).json({ error: 'Plantio não encontrado.' });
    const varieties = await pool.query(
      'SELECT id, name, description FROM varieties WHERE plant_id = $1 ORDER BY name',
      [id]
    );
    res.json({ ...plant.rows[0], varieties: varieties.rows });
  })
);

router.post(
  '/',
  requireAdmin,
  wrap(async (req, res) => {
    const { name, fields, varieties } = readPlant(req.body);
    if (!name) return res.status(400).json({ error: 'Informe o nome da hortaliça.' });
    const imageUrl = req.body.image ? await uploadImage(req.body.image) : null;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query(
        `INSERT INTO plants (name, image_url, ${TEXT_FIELDS.join(', ')}, created_by)
         VALUES ($1, $2, ${TEXT_FIELDS.map((_, i) => `$${i + 3}`).join(', ')}, $${TEXT_FIELDS.length + 3})
         RETURNING id`,
        [name, imageUrl, ...TEXT_FIELDS.map((k) => fields[k]), req.user.id]
      );
      await saveVarieties(client, rows[0].id, varieties);
      await client.query('COMMIT');
      res.status(201).json({ id: rows[0].id });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  })
);

router.put(
  '/:id',
  requireAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    const { name, fields, varieties } = readPlant(req.body);
    if (!Number.isInteger(id)) return res.status(404).json({ error: 'Plantio não encontrado.' });
    if (!name) return res.status(400).json({ error: 'Informe o nome da hortaliça.' });
    const newImage =
      typeof req.body.image === 'string' && req.body.image.startsWith('data:')
        ? await uploadImage(req.body.image)
        : null;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const sets = ['name = $1', 'image_url = COALESCE($2, image_url)'];
      TEXT_FIELDS.forEach((k, i) => sets.push(`${k} = $${i + 3}`));
      const result = await client.query(
        `UPDATE plants SET ${sets.join(', ')} WHERE id = $${TEXT_FIELDS.length + 3} RETURNING id`,
        [name, newImage, ...TEXT_FIELDS.map((k) => fields[k]), id]
      );
      if (!result.rows[0]) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: 'Plantio não encontrado.' });
      }
      await saveVarieties(client, id, varieties);
      await client.query('COMMIT');
      res.json({ id });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  })
);

router.delete(
  '/:id',
  requireAdmin,
  wrap(async (req, res) => {
    await pool.query('DELETE FROM plants WHERE id = $1', [Number(req.params.id)]);
    res.json({ ok: true });
  })
);

module.exports = router;
