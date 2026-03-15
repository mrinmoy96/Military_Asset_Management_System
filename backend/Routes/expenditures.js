const express = require('express');
const authenticateToken = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const logTransaction = require('../middleware/logger');
const db = require('../db/database');
const router = express.Router();

// GET expenditures
router.get('/', authenticateToken, authorize(['admin', 'base_commander']), (req, res) => {
    // similar filtering as assignments
    db.all(`SELECT e.*, ast.name as asset_name FROM expenditures e
            JOIN assets ast ON e.asset_id = ast.id`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// POST expenditures
router.post('/', authenticateToken, authorize(['admin', 'base_commander']), logTransaction('CREATE_EXPENDITURE'), (req, res) => {
    const { asset_id, base_id, quantity, reason } = req.body;
    if (!asset_id || !base_id) return res.status(400).json({ error: 'Missing fields' });

    db.run(`INSERT INTO expenditures (asset_id, base_id, quantity, expended_by, reason)
            VALUES (?, ?, ?, ?, ?)`,
        [asset_id, base_id, quantity || 1, req.user.id, reason],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            // Mark asset as expended (or reduce quantity if bulk)
            db.run('UPDATE assets SET status = ? WHERE id = ?', ['expended', asset_id]);
            res.status(201).json({ id: this.lastID });
        });
});

module.exports = router;