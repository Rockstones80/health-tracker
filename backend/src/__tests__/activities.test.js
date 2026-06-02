const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('mongoose', () => ({
  ...jest.requireActual('mongoose'),
  connect: jest.fn().mockResolvedValue({}),
}));

jest.mock('../models/Activity', () => ({
  find: jest.fn(),
  create: jest.fn(),
  findOne: jest.fn(),
}));

const Activity = require('../models/Activity');

const express = require('express');
const activityRoutes = require('../routes/activities');
const app = express();
app.use(express.json());
app.use('/api/activities', activityRoutes);

const TOKEN = jwt.sign({ userId: 'user123' }, process.env.JWT_SECRET || 'secret');
const AUTH = { Authorization: `Bearer ${TOKEN}` };

describe('GET /api/activities', () => {
  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/activities');
    expect(res.status).toBe(401);
  });

  it('returns activities for authenticated user', async () => {
    const mockActivities = [
      { _id: '1', type: 'running', value: 5, unit: 'km', date: new Date() },
    ];
    Activity.find.mockReturnValue({ sort: () => ({ limit: () => Promise.resolve(mockActivities) }) });
    const res = await request(app).get('/api/activities').set(AUTH);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});

describe('POST /api/activities', () => {
  it('returns 400 when required fields missing', async () => {
    const res = await request(app).post('/api/activities').set(AUTH).send({ type: 'running' });
    expect(res.status).toBe(400);
  });

  it('creates and returns activity', async () => {
    const mock = { _id: '1', type: 'running', value: 5, unit: 'km', date: new Date(), user: 'user123' };
    Activity.create.mockResolvedValue(mock);
    const res = await request(app)
      .post('/api/activities')
      .set(AUTH)
      .send({ type: 'running', value: 5, unit: 'km' });
    expect(res.status).toBe(201);
    expect(res.body.type).toBe('running');
  });
});

describe('DELETE /api/activities/:id', () => {
  it('returns 404 when activity not found', async () => {
    Activity.findOne.mockResolvedValue(null);
    const res = await request(app).delete('/api/activities/nonexistent').set(AUTH);
    expect(res.status).toBe(404);
  });

  it('deletes and returns success message', async () => {
    const mock = { deleteOne: jest.fn().mockResolvedValue({}) };
    Activity.findOne.mockResolvedValue(mock);
    const res = await request(app).delete('/api/activities/123').set(AUTH);
    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/deleted/i);
  });
});
