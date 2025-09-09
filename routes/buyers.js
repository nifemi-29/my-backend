// routes/buyers.js
const express = require('express');
const router = express.Router();
const pool = require('../db');

// ✅ GET all buyers (with optional ?vip=Gold)
router.get('/', async (req, res) => {
  try {
    const { vip } = req.query;
    let sql = 'SELECT * FROM Buyers';
    const params = [];

    if (vip) {
      sql += ' WHERE VIPStatus = ?';
      params.push(vip);
    }

    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// ✅ GET one buyer by ID
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM Buyers WHERE BuyerID = ?',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// ✅ POST new buyer
router.post('/', async (req, res) => {
  try {
    const {
      Name,
      Preferences,
      LastPurchase,
      TotalPurchases = 0,
      VIPStatus = 'Bronze',
      Phone,
      Email,
      PreferredPaymentMethod,
    } = req.body;

    const [result] = await pool.execute(
      `INSERT INTO Buyers 
      (Name, Preferences, LastPurchase, TotalPurchases, VIPStatus, Phone, Email, PreferredPaymentMethod) 
      VALUES (?,?,?,?,?,?,?,?)`,
      [
        Name,
        Preferences,
        LastPurchase,
        TotalPurchases,
        VIPStatus,
        Phone,
        Email,
        PreferredPaymentMethod,
      ]
    );

    const [rows] = await pool.execute(
      'SELECT * FROM Buyers WHERE BuyerID = ?',
      [result.insertId]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(400).json({ error: 'Email already exists' });
    res.status(500).json({ error: 'Database error' });
  }
});

// ✅ PUT update buyer
router.put('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const fields = req.body;
    const allowed = [
      'Name',
      'Preferences',
      'LastPurchase',
      'TotalPurchases',
      'VIPStatus',
      'Phone',
      'Email',
      'PreferredPaymentMethod',
    ];

    const sets = [];
    const params = [];
    for (const key of allowed) {
      if (fields[key] !== undefined) {
        sets.push(`${key} = ?`);
        params.push(fields[key]);
      }
    }

    if (!sets.length)
      return res.status(400).json({ error: 'No fields to update' });

    params.push(id);
    const sql = `UPDATE Buyers SET ${sets.join(', ')} WHERE BuyerID = ?`;
    await pool.execute(sql, params);

    const [rows] = await pool.execute(
      'SELECT * FROM Buyers WHERE BuyerID = ?',
      [id]
    );
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// ✅ DELETE buyer
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM Buyers WHERE BuyerID = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Not found' });
    }

    res.json({ deleted: true });
  } catch (err) {
    console.error(err); // logs the real MySQL error
    res.status(500).json({ error: 'Database error' });
  }
});
module.exports = router;
