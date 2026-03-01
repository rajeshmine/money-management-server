const request = require('supertest');
const mongoose = require('mongoose');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

let app;
beforeAll(() => {
  app = require('../index').app;
});

beforeEach(async () => {
  await User.deleteMany({});
});

describe('POST /api/auth/login', () => {
  it('returns 400 when user not found', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ phone: '9999999999', password: 'wrong' });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/not found|invalid/i);
  });

  it('returns 400 when password is invalid', async () => {
    const hashed = await bcrypt.hash('correct', 10);
    await User.create({ name: 'Test', phone: '9876543210', password: hashed, role: 'MEMBER' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ phone: '9876543210', password: 'wrong' });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/invalid|password/i);
  });

  it('returns token and user data on success', async () => {
    const hashed = await bcrypt.hash('secret123', 10);
    const user = await User.create({
      name: 'Admin User',
      phone: '9876543210',
      password: hashed,
      role: 'ADMIN',
      companyName: 'Test Co'
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ phone: '9876543210', password: 'secret123' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.role).toBe('ADMIN');
    expect(res.body.name).toBe('Admin User');
    expect(res.body.id).toBe(user._id.toString());
  });
});
