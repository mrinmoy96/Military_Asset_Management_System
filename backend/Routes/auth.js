const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db/database');
const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

router.post('/login', (req, res) => {
    const { username, password } = req.body;
    db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        bcrypt.compare(password, user.password_hash, (err, match) => {
            if (err) return res.status(500).json({ error: err.message });
            if (!match) return res.status(401).json({ error: 'Invalid credentials' });

            const token = jwt.sign(
                { id: user.id, username: user.username, role: user.role, baseId: user.base_id },
                JWT_SECRET,
                { expiresIn: '8h' }
            );
            res.json({ token, role: user.role, baseId: user.base_id });
        });
    });
});

router.post('/logout', (req, res) => {
    // Client discards token; server just acknowledges
    res.json({ message: 'Logged out' });
});

module.exports = router;