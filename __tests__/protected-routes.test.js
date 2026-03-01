const request = require('supertest');
const jwt = require('jsonwebtoken');

let app;
beforeAll(() => {
  app = require('../index').app;
});

function getAuthToken(role = 'ADMIN') {
  return jwt.sign(
    { id: '507f1f77bcf86cd799439011', role },
    process.env.JWT_SECRET || 'test-secret',
    { expiresIn: '1d' }
  );
}

describe('Protected routes require auth', () => {
  it('GET /api/groups/my-groups returns 401 without token', async () => {
    const res = await request(app)
      .get('/api/groups/my-groups?adminId=123&role=ADMIN');

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/token|authorization/i);
  });

  it('GET /api/super/admins returns 401 without token', async () => {
    const res = await request(app).get('/api/super/admins');
    expect(res.status).toBe(401);
  });

  it('GET /api/groups/my-groups returns 200 with valid token', async () => {
    const token = getAuthToken('ADMIN');
    const res = await request(app)
      .get('/api/groups/my-groups?adminId=507f1f77bcf86cd799439011&role=ADMIN')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/super/admins returns 403 for non-super-admin', async () => {
    const token = getAuthToken('ADMIN');
    const res = await request(app)
      .get('/api/super/admins')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.error).toMatch(/super admin/i);
  });
});
