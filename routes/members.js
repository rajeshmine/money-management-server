const router = require('express').Router();
const ChitGroup = require('../models/ChitGroup');
const Auction = require('../models/Auction');

// GET /api/members/my-groups - Groups the logged-in member belongs to
router.get('/my-groups', async (req, res) => {
  try {
    const memberId = req.user?.id;
    if (!memberId) return res.status(401).json({ error: 'Unauthorized' });

    const groups = await ChitGroup.find({
      members: memberId
    }).populate('createdBy', 'name companyName').select('-members');

    res.json(groups);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching groups', error: err.message });
  }
});

// GET /api/members/my-payments - Auction/payment history for member's groups
router.get('/my-payments', async (req, res) => {
  try {
    const memberId = req.user?.id;
    if (!memberId) return res.status(401).json({ error: 'Unauthorized' });

    const groups = await ChitGroup.find({ members: memberId }).select('_id');
    const groupIds = groups.map(g => g._id);

    const auctions = await Auction.find({ groupId: { $in: groupIds } })
      .populate('groupId', 'groupName totalValue')
      .populate('winnerId', 'name')
      .sort({ installmentNo: -1 })
      .limit(50);

    res.json(auctions);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching payments', error: err.message });
  }
});

module.exports = router;
