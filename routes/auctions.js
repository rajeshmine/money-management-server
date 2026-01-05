const router = require('express').Router();
const Auction = require('../models/Auction');

router.post('/entry', async (req, res) => {
  try {
    const newAuction = new Auction(req.body);
    await newAuction.save();
    
    // Logic to notify members via SMS/App could go here
    
    res.status(201).json({ message: "Auction Recorded" });
  } catch (err) {
    res.status(400).json({ error: err.message });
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