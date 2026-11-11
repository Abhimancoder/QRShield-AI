import express from 'express';
import {
  getAllScans,
  getScanById,
  createScanRecord,
  deleteScanRecord
} from '../controllers/scanController.js';

const router = express.Router();

// GET /api/history — Search & filter scans
router.get('/', getAllScans);

// GET /api/history/:id — Single scan forensic details
router.get('/:id', getScanById);

// POST /api/history — Save a new scan record
router.post('/', createScanRecord);

// DELETE /api/history/:id — Remove scan record
router.delete('/:id', deleteScanRecord);

export default router;
