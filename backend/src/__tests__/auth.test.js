const request = require('supertest');

// Use in-memory mock for tests
jest.mock('mongoose', () => {
  const actual = jest.requireActual('mongoose');
  return {
    ...actual,
    connect: jest.fn().mockResolvedValue({}),
  };
});

const bcrypt = require('bcryptjs');

const mockUser = {
  _id: '64f0000000000000000000001',
  name: 'Test User',
  email: 'test@example.com',
  password: bcrypt.hashSync('password123', 10),
  comparePassword: async function (p) { return bcrypt.compare(p, this.password); },
  toJSON: function () { const o = { ...this }; delete o.password; return o; },
};

jest.mock('../models/User', () => ({
  findOne: jest.fn(),
  create: jest.fn(),
}));

const User = require('../models/User');

// Minimal express app for tests
const express = require('express');
const authRoutes = require('../routes/auth');
const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);

describe('POST /api/auth/register', () => {
  it('returns 400 when fields missing', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'a@b.com' });
    expect(res.status).toBe(400);
    expect(res.body.message).toBeDefined();
  });

  it('returns 400 for invalid email', async () => {
    User.findOne.mockResolvedValue(null);
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test', email: 'notanemail', password: 'password123',
    });
    expect(res.status).toBe(400);
  });

  it('returns 400 if email already exists', async () => {
    User.findOne.mockResolvedValue(mockUser);
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test', email: 'test@example.com', password: 'password123',
    });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already registered/i);
  });

  it('returns 201 with token on success', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue(mockUser);
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User', email: 'new@example.com', password: 'password123',
    });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBeDefined();
  });
});

describe('POST /api/auth/login', () => {
  it('returns 401 for wrong password', async () => {
    User.findOne.mockResolvedValue(mockUser);
    const res = await request(app).post('/api/auth/login').send({
      email: 'test@example.com', password: 'wrongpassword',
    });
    expect(res.status).toBe(401);
  });

  it('returns 200 with token on valid credentials', async () => {
    User.findOne.mockResolvedValue(mockUser);
    const res = await request(app).post('/api/auth/login').send({
      email: 'test@example.com', password: 'password123',
    });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });
});
