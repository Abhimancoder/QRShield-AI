import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;

// Start HTTP Server immediately so local API is responsive
app.listen(PORT, () => {
  console.log(`🛡️  QRShield AI Server running on http://localhost:${PORT}`);
  console.log(`📡 Health check available at http://localhost:${PORT}/api/health`);
});

// Attempt MongoDB connection in background
connectDB();

export default app;
