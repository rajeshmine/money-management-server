const request = require('supertest');
const mongoose = require('mongoose');
const User = require('../models/User');
const ChitGroup = require('../models/ChitGroup');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

let app;
let adminToken;
let adminId;

beforeAll(async () => {
  app = require('../index').app;

  const hashed = await bcrypt.hash('admin123', 10);
  const admin = await User.create({
    name: 'Test Admin',
    phone: '1111111111',
    password: hashed,
    role: 'ADMIN',
    companyName: 'Test Co'
  });
  adminId = admin._id.toString();
  adminToken = jwt.sign(
    { id: adminId, role: 'ADMIN' },
    process.env.JWT_SECRET || 'test-secret',
    { expiresIn: '1d' }
  );
});

beforeEach(async () => {
  await ChitGroup.deleteMany({});
});

describe('POST /api/groups/create', () => {
  it('creates a new chit group', async () => {
    const res = await request(app)
      .post('/api/groups/create')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        groupName: 'Gold Chit 2026',
        totalValue: 200000,
        duration: 20,
        membersCount: 20,
        paymentType: 'VARIABLE',
        adminId,
        companyName: 'Test Co'
      });

    expect(res.status).toBe(201);
    expect(res.body.groupName).toBe('Gold Chit 2026');
    expect(res.body.totalValue).toBe(200000);
    expect(res.body.status).toBe('UPCOMING');
  });
});

describe('GET /api/groups/my-groups', () => {
  it('returns groups for admin', async () => {
    await ChitGroup.create({
      groupName: 'My Group',
      totalValue: 100000,
      duration: 12,
      membersCount: 12,
      paymentType: 'FIXED',
      createdBy: adminId
    });

    const res = await request(app)
      .get(`/api/groups/my-groups?adminId=${adminId}&role=ADMIN`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].groupName).toBe('My Group');
  });
});

describe('DELETE /api/groups/:groupId', () => {
  it('deletes a group without auction history', async () => {
    const group = await ChitGroup.create({
      groupName: 'To Delete',
      totalValue: 100000,
      duration: 12,
      membersCount: 12,
      paymentType: 'FIXED',
      createdBy: adminId
    });
    const groupId = group._id.toString();

    const res = await request(app)
      .delete(`/api/groups/${groupId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Group deleted');
    const found = await ChitGroup.findById(groupId);
    expect(found).toBeNull();
  });

  it('returns 404 for non-existent group', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app)
      .delete(`/api/groups/${fakeId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(404);
  });
});
