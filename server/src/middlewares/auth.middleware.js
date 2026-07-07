const jwt = require('jsonwebtoken');
const prisma = require('../config/db');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authorization token required' });
    }

    const token = authHeader.split(' ')[1];
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      console.error('JWT_SECRET environment variable is not configured');
      return res.status(500).json({ error: 'Server configuration error' });
    }
    
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded.id || !decoded.role) {
      return res.status(401).json({ error: 'Invalid token structure' });
    }

    let user = null;
    if (decoded.role === 'DOCTOR') {
      user = await prisma.doctor.findFirst({
        where: { id: decoded.id, deletedAt: null }
      });
    } else if (decoded.role === 'PATIENT') {
      user = await prisma.patient.findFirst({
        where: { id: decoded.id, deletedAt: null }
      });
    }

    if (!user) {
      return res.status(401).json({ error: 'User not found or deactivated' });
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: decoded.role,
    };

    next();
  } catch (error) {
    console.error('Authentication Error:', error.message);
    return res.status(401).json({ error: 'Invalid or expired authorization token' });
  }
};

const authorize = (roles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    if (roles.length && !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient privileges' });
    }
    next();
  };
};

module.exports = { authenticate, authorize };
