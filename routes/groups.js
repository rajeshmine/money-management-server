const router = require('express').Router();
const ChitGroup = require('../models/ChitGroup');


// GET GROUP DETAILS BY ID
router.get('/group-details/:groupId', async (req, res) => {
  try {
    const { groupId } = req.params;

    // We find the group and use .populate to turn member IDs into full objects
    const group = await ChitGroup.findById(groupId).populate({
      path: 'members',
      select: 'name phone' // Only fetch necessary fields
    });

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    res.status(200).json(group);
  } catch (err) {
    res.status(500).json({ 
      message: "Error fetching group details", 
      error: err.message 
    });
  }
});
// POST: Create a new group
router.post('/create', async (req, res) => {
  const { groupName, totalValue, duration, membersCount, paymentType, adminId, companyName } = req.body;

  try {
    const newGroup = new ChitGroup({
      groupName,
      totalValue,
      duration,
      membersCount,
      paymentType,
      createdBy: adminId,
      companyName: companyName,
      status: 'UPCOMING'
    });

    const savedGroup = await newGroup.save();
    res.status(201).json(savedGroup);
  } catch (err) {
    res.status(400).json({ message: "Error creating group", error: err.message });
  }
});

// GET: Fetch groups based on role
router.get('/my-groups', async (req, res) => {
  const { adminId, role } = req.query;
  try {
    let groups;
    if (role === 'SUPER_ADMIN') {
      groups = await ChitGroup.find().populate('createdBy', 'name companyName');
    } else {
      groups = await ChitGroup.find({ createdBy: adminId });
    }
    res.json(groups);
  } catch (err) {
    res.status(500).json({ message: "Fetch failed" });
  }
});

// GET members of a specific group
router.get('/:groupId/members', async (req, res) => {
  try {
    const group = await ChitGroup.findById(req.params.groupId)
      .populate({
        path: 'members',
        select: 'name phone status' // Only fetch necessary fields
      });

    if (!group) return res.status(404).json({ message: "Group not found" });

    res.json({
      group: {
        groupName: group.groupName,
        membersCount: group.membersCount,
        paymentType: group.paymentType
      },
      members: group.members
    });
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

// routes/groups.js
// API to assign a member to a specific ticket number (index)
router.post('/assign-member', async (req, res) => {
  try {
    const { groupId, memberId, slotIndex } = req.body;

    // We use a dynamic string to target the specific array index
    // If slotIndex is 4, updatePath becomes "members.4"
    const updatePath = `members.${slotIndex}`;

    const updatedGroup = await ChitGroup.findByIdAndUpdate(
      groupId,
      { 
        $set: { [updatePath]: memberId } 
      },
      { new: true } // returns the updated document
    );

    if (!updatedGroup) {
      return res.status(404).json({ message: "Group not found" });
    }

    res.status(200).json({ message: "Slot updated successfully", group: updatedGroup });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;