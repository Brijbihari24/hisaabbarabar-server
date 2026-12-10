import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';

vi.mock('../src/config/prisma.js', () => ({
    prisma: { $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]) },
}));

import app from '../src/app';
import { prisma } from '../src/config/prisma';

describe('GET /api/v1/health/db', () => {
    it('return 200 When database responds', async () => {
        const res = await request(app).get('/api/v1/health/db');

        expect(res.status).toBe(200);
        expect(res.body.database).toBe('up');
    });

    it('return 503 when database is down', async () => {
        await prisma.$queryRaw.mockRejectedValueOnce(new Error('connection refused'));

        const res = await request(app).get('/api/v1/health/db');

        expect(res.status).toBe(503);
        expect(res.body.database).toBe('down');
    });
});
