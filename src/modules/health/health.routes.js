import { Router } from 'express';
import { prisma } from '../../../src/config/prisma.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

router.get('/health/db', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      status: 'ok',
      database: 'up',
    });
  } catch (err) {
    console.log('====================================');
    console.log('error ->', err);
    console.log('====================================');
    res.status(503).json({
      status: 'error',
      database: 'down',
    });
  }
});

export default router;
