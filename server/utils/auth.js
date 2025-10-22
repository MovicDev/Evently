const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret';

function signToken(user) {
  return jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
}

async function getUserFromToken(token) {
  if (!token) return null;
  try {
    const decoded = jwt.verify(token.replace(/^Bearer\s+/i, ''), JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return null;
    // normalize fields used in resolvers
    return { id: user.id, email: user.email, name: user.name, role: user.role };
  } catch (err) {
    return null;
  }
}

module.exports = { signToken, getUserFromToken };
