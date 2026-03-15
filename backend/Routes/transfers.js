const express = require('express');
const authenticateToken = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const logTransaction = require('../middleware/logger');
const db = require('../db/database');
const router = express.Router();

// GET /transfers - list transfer history
router.get('/', authenticateToken, authorize(['admin', 'logistics_officer', 'base_commander']), (req, res) => {
    // similar filtering as purchases
    db.all(`SELECT t.*, a.name as asset_name, fb.name as from_base, tb.name as to_base
            FROM transfers t
            JOIN assets a ON t.asset_id = a.id
            JOIN bases fb ON t.from_base_id = fb.id
            JOIN bases tb ON t.to_base_id = tb.id`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// POST /transfers - initiate transfer
router.post('/', authenticateToken, authorize(['admin', 'logistics_officer']), logTransaction('CREATE_TRANSFER'), (req, res) => {
    const { asset_id, to_base_id } = req.body;
    if (!asset_id || !to_base_id) return res.status(400).json({ error: 'Missing fields' });

    // Get current base of asset
    db.get('SELECT current_base_id FROM assets WHERE id = ?', [asset_id], (err, asset) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!asset) return res.status(404).json({ error: 'Asset not found' });

        const from_base_id = asset.current_base_id;
        if (from_base_id === to_base_id) {
            return res.status(400).json({ error: 'Asset already at destination base' });
        }

        // Insert transfer record
        db.run(`INSERT INTO transfers (asset_id, from_base_id, to_base_id, transferred_by, status)
                VALUES (?, ?, ?, ?, 'pending')`,
            [asset_id, from_base_id, to_base_id, req.user.id],
            function(err) {
                if (err) return res.status(500).json({ error: err.message });
                // Update asset status to in_transit
                db.run('UPDATE assets SET status = ? WHERE id = ?', ['in_transit', asset_id]);
                res.status(201).json({ id: this.lastID });
            });
    });
});

// PUT /transfers/:id/complete - mark transfer as completed
router.put('/:id/complete', authenticateToken, authorize(['admin', 'logistics_officer']), logTransaction('COMPLETE_TRANSFER'), (req, res) => {
    const transferId = req.params.id;
    db.get('SELECT asset_id, to_base_id FROM transfers WHERE id = ?', [transferId], (err, transfer) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!transfer) return res.status(404).json({ error: 'Transfer not found' });

        // Update transfer status and asset location
        db.run(`UPDATE transfers SET status = 'completed', completed_at = CURRENT_TIMESTAMP WHERE id = ?`, [transferId]);
        db.run(`UPDATE assets SET current_base_id = ?, status = 'available' WHERE id = ?`, [transfer.to_base_id, transfer.asset_id]);
        res.json({ message: 'Transfer completed' });
    });
});

module.exports = router;