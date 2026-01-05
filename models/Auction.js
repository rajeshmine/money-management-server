const mongoose = require('mongoose');

const auctionSchema = new mongoose.Schema({
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChitGroup', required: true },
  winnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  auctionDate: { type: Date, default: Date.now },
  installmentNo: Number,      // தவணை (e.g., 12)
  chitValue: Number,          // சீட்டுத் தொகை (e.g., 300,000)
  bidAmount: Number,          // தள்ளுபடி (e.g., 40,000)
  remainingAmount: Number,    // மீதித்தொகை (e.g., 260,000)
  dividendPerMember: Number,  // லாப பங்கு
  payableAmount: Number,      // 1 சீட்டுத் தொகை (e.g., 13,450)
});

module.exports = mongoose.model('Auction', auctionSchema);

