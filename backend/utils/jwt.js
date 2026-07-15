const jwt = require('jsonwebtoken');

const getSecret = () => {
  const secret = process.env.JWT_SECRET || 'dev-expense-tracker-secret';
  if (!process.env.JWT_SECRET) {
    console.warn('⚠️ JWT_SECRET not set, using fallback development secret.');
  }
  return secret;
};

const generateToken = (userId) => {
  const secret = getSecret();
  return jwt.sign({ id: userId }, secret, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

const verifyToken = (token) => {
  const secret = getSecret();
  return jwt.verify(token, secret);
};

module.exports = { generateToken, verifyToken };
