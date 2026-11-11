import express from 'express';
import { getDashboardStats } from '../controllers/statsController.js';

const router = express.Router();

// GET /api/stats
router.get('/', getDashboardStats);

export default router;
