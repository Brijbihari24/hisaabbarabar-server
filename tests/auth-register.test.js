import { describe, it, beforeEach, vi, expect } from 'vitest';
import request from 'supertest';

vi.mock('../src/config/prisma.js', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

import app from '../src/app';
import { prisma } from '../src/config/prisma';

const validBody = {
  name: 'Rahul',
  email: 'rahul@test.com',
  password: 'secret1234',
};

describe('POST /api/v1/auth/register', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a user and never returns the password hash', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({
      id: 1,
      name: 'Rahul',
      email: 'rahul@test.com',
      createdAt: new Date(),
    });

    const res = await request(app).post('/api/v1/auth/register').send(validBody);

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('rahul@test.com');
    expect(res.body.user.passwordHash).toBeUndefined();

    const saved = prisma.user.create.mock.calls[0][0].data;
    expect(saved.email).toBe('rahul@test.com');
    expect(saved.hashedPassword).not.toBe(validBody.password);
  });

  it('return 400 for invalid input', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: '',
      email: 'not-an-email',
      password: 'short',
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('return 409 When the email is already registered', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'u1' });
    const res = await request(app).post('/api/v1/auth/register').send(validBody);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
    expect(prisma.user.create).not.toHaveBeenCalled();
  });
});
