import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'qrshield_super_secure_jwt_secret_change_in_production_2025';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// In-memory user store for offline/demo operation
let inMemoryUsers = [
  {
    id: 'USR-ADMIN-01',
    username: 'secops_lead',
    email: 'analyst@qrshield.io',
    // Hash for 'Password123!'
    passwordHash: '$2a$10$wEsmZ2fPZgqH0H3yL2qOqeaRlhfU2a7V5BvO5r9jI0Wq.1A7z2b4a',
    role: 'admin',
    mfaEnabled: true,
    createdAt: new Date()
  }
];

// Helper to check MongoDB
const isMongoConnected = () => mongoose.connection.readyState === 1;

// Helper to sign JWT
const signToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

/**
 * POST /api/auth/register
 */
export const registerUser = async (req, res) => {
  try {
    const { username, email, password, role = 'analyst' } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ success: false, error: 'Please provide username, email, and password' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, error: 'Password must be at least 6 characters long' });
    }

    const cleanEmail = email.toLowerCase().trim();

    if (isMongoConnected()) {
      const existing = await User.findOne({ $or: [{ email: cleanEmail }, { username }] });
      if (existing) {
        return res.status(400).json({ success: false, error: 'User with this email or username already exists' });
      }

      const user = await User.create({ username, email: cleanEmail, password, role });
      const token = signToken({ id: user._id, role: user.role, email: user.email });

      return res.status(201).json({
        success: true,
        token,
        user: { id: user._id, username: user.username, email: user.email, role: user.role, mfaEnabled: user.mfaEnabled }
      });
    }

    // In-Memory Fallback
    const existingMemory = inMemoryUsers.find(u => u.email === cleanEmail || u.username === username);
    if (existingMemory) {
      return res.status(400).json({ success: false, error: 'User already exists in session' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const newUserId = `USR-${Math.floor(1000 + Math.random() * 9000)}`;

    const newUser = {
      id: newUserId,
      username,
      email: cleanEmail,
      passwordHash,
      role,
      mfaEnabled: true,
      createdAt: new Date()
    };
    inMemoryUsers.push(newUser);

    const token = signToken({ id: newUserId, role, email: cleanEmail });
    return res.status(201).json({
      success: true,
      token,
      user: { id: newUserId, username, email: cleanEmail, role, mfaEnabled: true }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * POST /api/auth/login
 */
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Please enter email and password' });
    }

    const cleanEmail = email.toLowerCase().trim();

    if (isMongoConnected()) {
      const user = await User.findOne({ email: cleanEmail }).select('+password');
      if (!user) {
        return res.status(401).json({ success: false, error: 'Invalid email or password credentials' });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ success: false, error: 'Invalid email or password credentials' });
      }

      const token = signToken({ id: user._id, role: user.role, email: user.email });
      return res.json({
        success: true,
        token,
        user: { id: user._id, username: user.username, email: user.email, role: user.role, mfaEnabled: user.mfaEnabled }
      });
    }

    // In-Memory Fallback Check
    // Special shortcut for demo account
    if (cleanEmail === 'analyst@qrshield.io' && password === 'Password123!') {
      const token = signToken({ id: 'USR-ADMIN-01', role: 'admin', email: cleanEmail });
      return res.json({
        success: true,
        token,
        user: { id: 'USR-ADMIN-01', username: 'SecOps Administrator', email: cleanEmail, role: 'admin', mfaEnabled: true }
      });
    }

    const memoryUser = inMemoryUsers.find(u => u.email === cleanEmail);
    if (!memoryUser) {
      return res.status(401).json({ success: false, error: 'Invalid email or password credentials' });
    }

    const match = await bcrypt.compare(password, memoryUser.passwordHash);
    if (!match) {
      return res.status(401).json({ success: false, error: 'Invalid email or password credentials' });
    }

    const token = signToken({ id: memoryUser.id, role: memoryUser.role, email: cleanEmail });
    return res.json({
      success: true,
      token,
      user: { id: memoryUser.id, username: memoryUser.username, email: cleanEmail, role: memoryUser.role, mfaEnabled: memoryUser.mfaEnabled }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * GET /api/auth/me
 */
export const getMe = async (req, res) => {
  try {
    return res.json({
      success: true,
      user: req.user
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};
