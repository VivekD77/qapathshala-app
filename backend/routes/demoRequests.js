const express = require('express');
const db = require('../db');
const adminAuth = require('../middleware/adminAuth');
const rateLimit = require('../middleware/rateLimit');
const { validateDemoRequest, STATUSES } = require('../validate');
const { notifyOwner } = require('../notify');

const router = express.Router();

// PUBLIC: website form submits here (max 10 per 15 min per IP)
router.post('/', rateLimit(10, 15 * 60 * 1000), async (req, res) => {
  const { errors, value } = validateDemoRequest(req.body);
  if (errors.length) return res.status(400).json({ message: errors[0], errors });

  try {
    const [r] = await db.query(
      'INSERT INTO demo_requests (full_name, phone, email, course) VALUES (?, ?, ?, ?)',
      [value.name, value.phone, value.email, value.course]
    );
    notifyOwner(value); // fire-and-forget WhatsApp alert
    res.status(201).json({ message: 'Thanks! We will contact you shortly.', requestId: r.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  }
});

// ADMIN: list requests (?status=NEW&course=Manual%20Testing)
router.get('/', adminAuth, async (req, res) => {
  try {
    const where = [];
    const params = [];
    if (req.query.status) { where.push('status = ?'); params.push(String(req.query.status)); }
    if (req.query.course) { where.push('course = ?'); params.push(String(req.query.course)); }
    const [rows] = await db.query(
      `SELECT request_id, full_name, phone, email, course, status, created_at
       FROM demo_requests ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
       ORDER BY created_at DESC, request_id DESC LIMIT 500`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load requests' });
  }
});

// ADMIN: update follow-up status
router.patch('/:id/status', adminAuth, async (req, res) => {
  const status = String(req.body && req.body.status || '');
  if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status' });
  try {
    const [r] = await db.query('UPDATE demo_requests SET status = ? WHERE request_id = ?', [status, req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update' });
  }
});

module.exports = router;
