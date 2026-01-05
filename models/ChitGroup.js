const mongoose = require('mongoose');

const ChitGroupSchema = new mongoose.Schema({
  groupName: { type: String, required: true },
  totalValue: { type: Number, required: true },
  duration: { type: Number, required: true },
  membersCount: { type: Number, required: true },
  paymentType: { 
    type: String, 
    enum: ['FIXED', 'VARIABLE'], 
    required: true 
  },
  
  members: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }],
 
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Admin ID
  companyName: String,
  status: { type: String, enum: ['UPCOMING', 'ACTIVE', 'COMPLETED'], default: 'UPCOMING' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ChitGroup', ChitGroupSchema);
