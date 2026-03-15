const express = require('express');
const authenticateToken = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const logTransaction = require('../middleware/logger');
const db = require('../db/database');
const router = express.Router();

// GET /purchases - list with filters
router.get('/', authenticateToken, authorize(['admin', 'logistics_officer', 'base_commander']), (req, res) => {
    const { dateFrom, dateTo, equipmentType, base } = req.query;
    let sql = `SELECT p.*, b.name as base_name, et.name as equipment_name 
               FROM purchases p
               JOIN bases b ON p.base_id = b.id
               JOIN equipment_types et ON p.equipment_type_id = et.id
               WHERE 1=1`;
    const params = [];
    if (base) {
        sql += ' AND p.base_id = ?';
        params.push(base);
    }
    if (equipmentType) {
        sql += ' AND p.equipment_type_id = ?';
        params.push(equipmentType);
    }
    if (dateFrom && dateTo) {
        sql += ' AND p.purchase_date BETWEEN ? AND ?';
        params.push(dateFrom, dateTo);
    }
    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// POST /purchases - create new purchase
router.post('/', authenticateToken, authorize(['admin', 'logistics_officer']), logTransaction('CREATE_PURCHASE'), (req, res) => {
    const { base_id, equipment_type_id, quantity, unit_price, purchase_date, notes } = req.body;
    if (!base_id || !equipment_type_id || !quantity || !purchase_date) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    const sql = `INSERT INTO purchases (base_id, equipment_type_id, quantity, unit_price, purchase_date, notes, created_by)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`;
    db.run(sql, [base_id, equipment_type_id, quantity, unit_price, purchase_date, notes, req.user.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        // Also increase asset inventory? For simplicity, we'll add assets later.
        res.status(201).json({ id: this.lastID });
    });
});

module.exports = router;