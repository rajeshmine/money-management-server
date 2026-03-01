const mongoose = require('mongoose');

const auctionSchema = new mongoose.Schema({
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChitGroup', required: true },
  winnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  auctionDate: { type: Date, default: Date.now },
  installmentNo: Number,      // தவணை (e.g., 12)
  chitValue: Number,          // சீட்டுத் தொகை (e.g., 300,000)
  bidAmount: Number,          // Amount winner receives (e.g., 40,000)
  adminFees: Number,         // Admin consultation fees (e.g., 1,000)
  remainingAmount: Number,    // Same as bidAmount - winner receives
  dividendPerMember: Number,  // (Legacy) savings per member
  payableAmount: Number,      // (bidAmount + adminFees) / members - each member pays
});

module.exports = mongoose.model('Auction', auctionSchema);

