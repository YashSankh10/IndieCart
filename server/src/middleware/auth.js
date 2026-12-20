const { verifyAccessToken } = require('../config/jwt');
const User = require('../models/User');
const Vendor = require('../models/Vendor');

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : req.cookies?.indiecart_token || '';

    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub);
    if (!user) {
      return res.status(401).json({ message: 'Account not found' });
    }
    if (user.status === 'SUSPENDED') {
      return res.status(403).json({ message: 'Your account has been suspended' });
    }

    req.user = user;
    if (user.role === 'VENDOR') {
      req.vendor = await Vendor.findOne({ user: user._id });
    }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired session token' });
  }
}

async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : req.cookies?.indiecart_token || '';
    if (token) {
      const payload = verifyAccessToken(token);
      const user = await User.findById(payload.sub);
      if (user && user.status === 'ACTIVE') {
        req.user = user;
      }
    }
  } catch (_) {
    // Ignore invalid optional tokens
  }
  next();
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission for this action' });
    }
    next();
  };
}

module.exports = { authenticate, optionalAuth, authorize };
