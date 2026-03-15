const express = require('express');
const authenticateToken = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const logTransaction = require('../middleware/logger');
const db = require('../db/database');
const router = express.Router();

// GET assignments
router.get('/', authenticateToken, authorize(['admin', 'base_commander']), (req, res) => {
    let sql = `SELECT a.*, ast.name as asset_name, u.username as assigned_by_name
               FROM assignments a
               JOIN assets ast ON a.asset_id = ast.id
               LEFT JOIN users u ON a.assigned_by = u.id`;
    const params = [];
    if (req.user.role !== 'admin') {
        sql += ' WHERE a.base_id = ?';
        params.push(req.user.baseId);
    }
    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// POST assignments
router.post('/', authenticateToken, authorize(['admin', 'base_commander']), logTransaction('CREATE_ASSIGNMENT'), (req, res) => {
    const { asset_id, assigned_to, base_id } = req.body;
    if (!asset_id || !assigned_to || !base_id) return res.status(400).json({ error: 'Missing fields' });

    db.run(`INSERT INTO assignments (asset_id, assigned_to, base_id, assigned_by)
            VALUES (?, ?, ?, ?)`,
        [asset_id, assigned_to, base_id, req.user.id],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            // Update asset status
            db.run('UPDATE assets SET status = ? WHERE id = ?', ['assigned', asset_id]);
            res.status(201).json({ id: this.lastID });
        });
});

// PUT /assignments/:id/return - return asset
router.put('/:id/return', authenticateToken, authorize(['admin', 'base_commander']), logTransaction('RETURN_ASSET'), (req, res) => {
    const assignmentId = req.params.id;
    db.get('SELECT asset_id FROM assignments WHERE id = ?', [assignmentId], (err, assignment) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!assignment) return res.status(404).json({ error: 'Assignment not found' });

        db.run(`UPDATE assignments SET returned_at = CURRENT_TIMESTAMP WHERE id = ?`, [assignmentId]);
        db.run(`UPDATE assets SET status = 'available' WHERE id = ?`, [assignment.asset_id]);
        res.json({ message: 'Asset returned' });
    });
});

module.exports = router;