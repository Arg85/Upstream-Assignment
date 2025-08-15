const jwt = require('jsonwebtoken');
const crypto = require('crypto');
 
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
 
/**
 * Generate a secure token for email actions
 */
function generateActionToken(approvalId, action) {
  const payload = {
    approvalId: approvalId.toString(),
    action: action, // 'approve', 'reject', 'hold'
    purpose: 'email_action',
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60), // 24 hours
    nonce: crypto.randomBytes(16).toString('hex') // Prevent replay attacks
  };
  
  return jwt.sign(payload, JWT_SECRET);
}
 
/**
 * Verify and decode an action token
 */
function verifyActionToken(token) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Validate required fields
    if (!decoded.approvalId || !decoded.action || decoded.purpose !== 'email_action') {
      throw new Error('Invalid token structure');
    }
    
    return decoded;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token has expired');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid token');
    }
    throw error;
  }
}
 
/**
 * Generate hash for storing in database (to track usage)
 */
function generateTokenHash(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}
 
/**
 * Generate all action tokens for an approval
 */
function generateActionTokens(approvalId) {
  const actions = ['approve', 'reject', 'hold'];
  const tokens = {};
  const hashes = {};
  
  actions.forEach(action => {
    const token = generateActionToken(approvalId, action);
    tokens[action] = token;
    hashes[action] = {
      hash: generateTokenHash(token),
      used: false
    };
  });
  
  return { tokens, hashes };
}
 
module.exports = {
  generateActionToken,
  verifyActionToken,
  generateTokenHash,
  generateActionTokens
};

 