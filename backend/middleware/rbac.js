function authorize(allowedRoles) {
    return (req, res, next) => {
        if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
        if (allowedRoles.includes(req.user.role)) {
            next();
        } else {
            res.status(403).json({ error: 'Access denied' });
        }
    };
}

// For base-specific access: check if user's baseId matches requested base
function authorizeBase() {
    return (req, res, next) => {
        const { baseId } = req.params; // assume endpoints include baseId in URL
        if (req.user.role === 'admin') return next();
        if (req.user.role === 'base_commander' && req.user.baseId == baseId) return next();
        res.status(403).json({ error: 'You can only access your own base' });
    };
}

module.exports = { authorize, authorizeBase };