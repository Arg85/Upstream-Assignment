const mongoose = require('mongoose');
 
const approvalSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxLength: 200
  },
  description: {
    type: String,
    trim: true,
    maxLength: 1000
  },
  approverEmail: {
    type: String,
    required: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'On Hold'],
    default: 'Pending'
  },
  tokens: {
    approve: {
      hash: String,
      used: { type: Boolean, default: false }
    },
    reject: {
      hash: String,
      used: { type: Boolean, default: false }
    },
    hold: {
      hash: String,
      used: { type: Boolean, default: false }
    }
  },
  expiresAt: {
    type: Date,
    required: true,
    default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});
 
// Update the updatedAt field before saving
approvalSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});
 
// Index for performance
approvalSchema.index({ approverEmail: 1, status: 1 });
approvalSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
 
module.exports = mongoose.model('Approval', approvalSchema);