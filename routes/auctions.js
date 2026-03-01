const router = require('express').Router();
const Auction = require('../models/Auction');
const ChitGroup = require('../models/ChitGroup');

router.post('/entry', async (req, res) => {
  try {
    const { groupId, winnerId, auctionDate, installmentNo, chitValue, bidAmount, adminFees, remainingAmount, dividendPerMember, payableAmount } = req.body;

    // Prevent duplicate auction for same group + installment
    const existing = await Auction.findOne({ groupId, installmentNo: Number(installmentNo) });
    if (existing) {
      return res.status(400).json({ error: `Auction for installment #${installmentNo} already exists for this group` });
    }

    const newAuction = new Auction({
      groupId,
      winnerId,
      auctionDate: auctionDate || new Date(),
      installmentNo: Number(installmentNo),
      chitValue,
      bidAmount,
      adminFees: Number(adminFees) || 0,
      remainingAmount,
      dividendPerMember: dividendPerMember ?? 0,
      payableAmount
    });
    await newAuction.save();

    // Group status: UPCOMING→ACTIVE on first auction; COMPLETED when last installment (based on membersCount) is recorded
    const group = await ChitGroup.findById(groupId);
    if (group) {
      const totalInstallments = group.membersCount ?? group.duration;
      const isLastInstallment = totalInstallments && Number(installmentNo) >= totalInstallments;
      const newStatus = isLastInstallment ? 'COMPLETED'
        : group.status === 'UPCOMING' ? 'ACTIVE'
        : null;
      if (newStatus) {
        await ChitGroup.findByIdAndUpdate(groupId, { status: newStatus });
      }
    }

    res.status(201).json({ message: "Auction Recorded", auction: newAuction });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH: Update auction
router.patch('/:auctionId', async (req, res) => {
  try {
    const { winnerId, auctionDate, installmentNo, bidAmount, adminFees, remainingAmount, dividendPerMember, payableAmount } = req.body;
    const update = {};
    if (winnerId != null) update.winnerId = winnerId;
    if (auctionDate != null) update.auctionDate = auctionDate;
    if (installmentNo != null) update.installmentNo = installmentNo;
    if (bidAmount != null) update.bidAmount = bidAmount;
    if (adminFees != null) update.adminFees = adminFees;
    if (remainingAmount != null) update.remainingAmount = remainingAmount;
    if (dividendPerMember != null) update.dividendPerMember = dividendPerMember;
    if (payableAmount != null) update.payableAmount = payableAmount;

    const auction = await Auction.findByIdAndUpdate(req.params.auctionId, update, { new: true })
      .populate('winnerId', 'name').populate('groupId', 'groupName');
    if (!auction) return res.status(404).json({ message: "Auction not found" });
    res.json(auction);
  } catch (err) {
    res.status(400).json({ message: "Update failed", error: err.message });
  }
});

// DELETE: Remove auction
router.delete('/:auctionId', async (req, res) => {
  try {
    const auction = await Auction.findByIdAndDelete(req.params.auctionId);
    if (!auction) return res.status(404).json({ message: "Auction not found" });
    res.json({ message: "Auction deleted" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed", error: err.message });
  }
});

router.get('/group/:groupId', async (req, res) => {
  try {
    const auctions = await Auction.find({ groupId: req.params.groupId })
      .populate('winnerId', 'name') // Pulls member name from Member collection
      .sort({ installmentNo: -1 }); // Show latest auction first
    
    res.json(auctions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;