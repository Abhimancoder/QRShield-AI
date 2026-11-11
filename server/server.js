import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import operationsRoutes from './routes/operationsRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import scanRoutes from './routes/scanRoutes.js';
import historyRoutes from './routes/historyRoutes.js';
import platformRoutes from './routes/platformRoutes.js';
import authRoutes from './routes/authRoutes.js';
import aiRoutes from './routes/aiRoutes.js';

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Parsing Middleware
app.use(helmet({
  contentSecurityPolicy: false // Allows PDF preview in browser iframes
}));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check Endpoint (To verify backend is running)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    service: 'QRShield AI Backend',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Operations, Stats, Scanning, History, Platform, Auth & AI Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/operations', operationsRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/scan', scanRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/scans', historyRoutes);
app.use('/api', platformRoutes);

// Centralized 404 Route Handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint Not Found',
    path: req.originalUrl
  });
});

// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('[QRShield Error]:', err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    status: err.status || 500
  });
});

// Start HTTP Server immediately so API is responsive
const server = app.listen(PORT, () => {
  console.log(`🛡️  QRShield AI Server running on http://localhost:${PORT}`);
  console.log(`📡 Health check available at http://localhost:${PORT}/api/health`);
});

// Attempt MongoDB connection in background
connectDB();

export default app;
