const winston = require('winston');
const path = require('path');

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.json(),
    transports: [
        new winston.transports.File({ filename: path.join(__dirname, '../logs/transactions.log') })
    ]
});

function logTransaction(action, details = {}) {
    return (req, res, next) => {
        // store original send to intercept after response
        const originalSend = res.send;
        res.send = function(body) {
            if (req.user) {
                logger.info({
                    user: req.user.id,
                    action,
                    details,
                    ip: req.ip,
                    timestamp: new Date().toISOString(),
                    responseStatus: res.statusCode
                });
            }
            originalSend.call(this, body);
        };
        next();
    };
}

module.exports = logTransaction;